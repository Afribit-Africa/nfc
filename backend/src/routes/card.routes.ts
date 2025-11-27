import { Router, Response } from 'express';
import { AuthRequest, authenticateToken } from '../middleware/auth';
import { Card, CardStatus } from '../models/Card';
import { encrypt, decrypt, generateRandomHex } from '../utils/encryption';
import { createBTCPayService } from '../services/btcpay.service';

const router = Router();

/**
 * POST /api/cards/register
 * Register a new NFC card
 */
router.post('/register', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const merchant = req.merchant!;
    const { cardUid, k0, k1, k2, k3, k4 } = req.body;

    // Validation
    if (!cardUid || !k0 || !k1 || !k2) {
      res.status(400).json({ error: 'Card UID and keys (k0, k1, k2) are required' });
      return;
    }

    // Check if merchant has BTCPay configured
    if (!merchant.btcpayApiKey || !merchant.btcpayStoreId) {
      res.status(400).json({ error: 'BTCPay not configured. Please setup BTCPay first.' });
      return;
    }

    // Check if card already exists
    const existingCard = await Card.findOne({ where: { cardUid } });
    if (existingCard) {
      res.status(409).json({ error: 'Card already registered' });
      return;
    }

    // Create LNURL-withdraw using BTCPay pull payment
    const btcpayService = createBTCPayService(merchant.btcpayApiKey);
    const lnurlData = await btcpayService.createLNURLWithdraw(
      merchant.btcpayStoreId,
      cardUid,
      1000000 // 0.01 BTC max per withdrawal
    );

    // Store card with encrypted keys
    const card = await Card.create({
      merchantId: merchant.id,
      cardUid,
      lnurlw: lnurlData.lnurlw,
      pullPaymentId: lnurlData.pullPaymentId,
      k0Encrypted: encrypt(k0),
      k1Encrypted: encrypt(k1),
      k2Encrypted: encrypt(k2),
      k3Encrypted: k3 ? encrypt(k3) : undefined,
      k4Encrypted: k4 ? encrypt(k4) : undefined,
      status: CardStatus.ACTIVE,
    });

    res.status(201).json({
      message: 'Card registered successfully',
      card: {
        id: card.id,
        cardUid: card.cardUid,
        lnurlw: card.lnurlw,
        status: card.status,
        createdAt: card.createdAt,
      },
    });
  } catch (error: any) {
    console.error('Register card error:', error);
    res.status(500).json({
      error: 'Failed to register card',
      details: error.message,
    });
  }
});

/**
 * GET /api/cards
 * Get all cards for the authenticated merchant
 */
router.get('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const merchant = req.merchant!;

    const cards = await Card.findAll({
      where: { merchantId: merchant.id },
      order: [['createdAt', 'DESC']],
      attributes: ['id', 'cardUid', 'lnurlw', 'status', 'lastUsedAt', 'createdAt', 'updatedAt'],
    });

    res.json({
      cards: cards.map(card => ({
        id: card.id,
        cardUid: card.cardUid,
        lnurlw: card.lnurlw,
        status: card.status,
        lastUsedAt: card.lastUsedAt,
        createdAt: card.createdAt,
      })),
      total: cards.length,
    });
  } catch (error) {
    console.error('Get cards error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/cards/:cardId
 * Get specific card details
 */
router.get('/:cardId', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const merchant = req.merchant!;
    const { cardId } = req.params;

    const card = await Card.findOne({
      where: {
        id: cardId,
        merchantId: merchant.id,
      },
    });

    if (!card) {
      res.status(404).json({ error: 'Card not found' });
      return;
    }

    res.json({
      id: card.id,
      cardUid: card.cardUid,
      lnurlw: card.lnurlw,
      status: card.status,
      lastUsedAt: card.lastUsedAt,
      createdAt: card.createdAt,
      updatedAt: card.updatedAt,
    });
  } catch (error) {
    console.error('Get card error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/cards/:cardId/balance
 * Get card balance from BTCPay
 */
router.get('/:cardId/balance', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const merchant = req.merchant!;
    const { cardId } = req.params;

    if (!merchant.btcpayApiKey) {
      res.status(400).json({ error: 'BTCPay not configured' });
      return;
    }

    const card = await Card.findOne({
      where: {
        id: cardId,
        merchantId: merchant.id,
      },
    });

    if (!card) {
      res.status(404).json({ error: 'Card not found' });
      return;
    }

    const btcpayService = createBTCPayService(merchant.btcpayApiKey);
    const balanceData = await btcpayService.getCardBalance(card.pullPaymentId || '');

    res.json({
      cardUid: card.cardUid,
      balance: balanceData.balance,
      limit: balanceData.limit,
    });
  } catch (error: any) {
    console.error('Get balance error:', error);
    res.status(500).json({
      error: 'Failed to get card balance',
      details: error.message,
    });
  }
});

/**
 * POST /api/cards/:cardId/disable
 * Disable/reset a card
 */
router.post('/:cardId/disable', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const merchant = req.merchant!;
    const { cardId } = req.params;

    if (!merchant.btcpayApiKey) {
      res.status(400).json({ error: 'BTCPay not configured' });
      return;
    }

    const card = await Card.findOne({
      where: {
        id: cardId,
        merchantId: merchant.id,
      },
    });

    if (!card) {
      res.status(404).json({ error: 'Card not found' });
      return;
    }

    // Reset card in BTCPay
    const btcpayService = createBTCPayService(merchant.btcpayApiKey);
    await btcpayService.resetCard(card.pullPaymentId || '');

    // Update status in database
    card.status = CardStatus.DISABLED;
    await card.save();

    res.json({
      message: 'Card disabled successfully',
      cardUid: card.cardUid,
      status: card.status,
    });
  } catch (error: any) {
    console.error('Disable card error:', error);
    res.status(500).json({
      error: 'Failed to disable card',
      details: error.message,
    });
  }
});

export default router;
