import { Router, Response } from 'express';
import { AuthRequest, authenticateToken } from '../middleware/auth';
import { Merchant } from '../models/Merchant';
import { encrypt } from '../utils/encryption';
import { BlinkService } from '../services/blink.service';
import { BTCPayService } from '../services/btcpay.service';

const router = Router();

/**
 * GET /api/merchant/profile
 * Get merchant profile information
 */
router.get('/profile', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const merchant = req.merchant!;

    res.json({
      id: merchant.id,
      email: merchant.email,
      businessName: merchant.businessName,
      hasBlinkConfig: !!merchant.blinkApiKey,
      hasBTCPayConfig: !!merchant.btcpayApiKey,
      blinkWallets: {
        btc: merchant.blinkWalletIdBTC,
        usd: merchant.blinkWalletIdUSD,
      },
      btcpay: {
        storeId: merchant.btcpayStoreId,
        factoryId: merchant.btcpayFactoryId,
      },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/merchant/configure-blink
 * Save Blink API credentials and wallet IDs
 */
router.post('/configure-blink', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const merchant = req.merchant!;
    const { blinkApiKey, walletIdBTC, walletIdUSD } = req.body;

    if (!blinkApiKey) {
      res.status(400).json({ error: 'Blink API key is required' });
      return;
    }

    // Validate API key by testing connection
    const blinkService = new BlinkService(blinkApiKey);
    const isValid = await blinkService.validateApiKey();

    if (!isValid) {
      res.status(400).json({ error: 'Invalid Blink API key' });
      return;
    }

    // Get account info to verify wallet IDs
    const accountInfo = await blinkService.getAccountInfo();
    const wallets = accountInfo.defaultAccount.wallets;

    // Encrypt and save
    merchant.blinkApiKey = encrypt(blinkApiKey);
    merchant.blinkWalletIdBTC = walletIdBTC || wallets.find(w => w.walletCurrency === 'BTC')?.id;
    merchant.blinkWalletIdUSD = walletIdUSD || wallets.find(w => w.walletCurrency === 'USD')?.id;

    await merchant.save();

    res.json({
      message: 'Blink configuration saved successfully',
      wallets: {
        btc: merchant.blinkWalletIdBTC,
        usd: merchant.blinkWalletIdUSD,
      },
    });
  } catch (error) {
    console.error('Configure Blink error:', error);
    res.status(500).json({ error: 'Failed to configure Blink' });
  }
});

/**
 * POST /api/merchant/configure-btcpay
 * Setup BTCPay store and Bolt Card Factory
 */
router.post('/configure-btcpay', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const merchant = req.merchant!;
    const { btcpayApiKey, storeName, factoryName } = req.body;

    if (!btcpayApiKey) {
      res.status(400).json({ error: 'BTCPay API key is required' });
      return;
    }

    if (!merchant.blinkApiKey || !merchant.blinkWalletIdBTC) {
      res.status(400).json({ error: 'Please configure Blink first' });
      return;
    }

    const btcpayService = new BTCPayService(btcpayApiKey);

    // Create store
    const store = await btcpayService.createStore(
      storeName || merchant.businessName || `${merchant.email}'s Store`
    );

    // Link Lightning node with Blink connection string
    const connectionString = `type=blink;server=https://api.blink.sv/graphql;api-key=${merchant.blinkApiKey};wallet-id=${merchant.blinkWalletIdBTC}`;
    await btcpayService.linkLightningNode(store.id, connectionString);

    // Create Bolt Card Factory
    const factory = await btcpayService.createFactory(
      store.id,
      factoryName || 'Default Factory'
    );

    // Save configuration
    merchant.btcpayApiKey = encrypt(btcpayApiKey);
    merchant.btcpayStoreId = store.id;
    merchant.btcpayFactoryId = factory.factoryId;

    await merchant.save();

    res.json({
      message: 'BTCPay configuration completed successfully',
      storeId: store.id,
      factoryId: factory.factoryId,
    });
  } catch (error: any) {
    console.error('Configure BTCPay error:', error);
    res.status(500).json({
      error: 'Failed to configure BTCPay',
      details: error.message,
    });
  }
});

/**
 * PUT /api/merchant/profile
 * Update merchant profile
 */
router.put('/profile', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const merchant = req.merchant!;
    const { businessName } = req.body;

    if (businessName) {
      merchant.businessName = businessName;
      await merchant.save();
    }

    res.json({
      message: 'Profile updated successfully',
      merchant: {
        id: merchant.id,
        email: merchant.email,
        businessName: merchant.businessName,
      },
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
