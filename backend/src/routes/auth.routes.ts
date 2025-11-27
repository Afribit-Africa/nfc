import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { Merchant } from '../models/Merchant';
import { Session } from '../models/Session';
import { hashPassword, verifyPassword } from '../utils/encryption';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET!;

/**
 * POST /api/auth/register
 * Register a new merchant account
 */
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password, businessName } = req.body;

    // Validation
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters' });
      return;
    }

    // Check if merchant already exists
    const existingMerchant = await Merchant.findOne({ where: { email } });
    if (existingMerchant) {
      res.status(409).json({ error: 'Email already registered' });
      return;
    }

    // Hash password
    const passwordHash = hashPassword(password);

    // Create merchant
    const merchant = await Merchant.create({
      email,
      passwordHash,
      businessName,
    });

    // Generate JWT token
    const token = jwt.sign({ merchantId: merchant.id }, JWT_SECRET, {
      expiresIn: '30d',
    });

    // Create session
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await Session.create({
      merchantId: merchant.id,
      token,
      expiresAt,
    });

    res.status(201).json({
      message: 'Merchant registered successfully',
      token,
      merchant: {
        id: merchant.id,
        email: merchant.email,
        businessName: merchant.businessName,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/auth/login
 * Login to merchant account
 */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    // Find merchant
    const merchant = await Merchant.findOne({ where: { email } });
    if (!merchant) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Verify password
    const isValidPassword = verifyPassword(password, merchant.passwordHash);
    if (!isValidPassword) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Check if account is active
    if (!merchant.isActive) {
      res.status(403).json({ error: 'Account is disabled' });
      return;
    }

    // Generate JWT token
    const token = jwt.sign({ merchantId: merchant.id }, JWT_SECRET, {
      expiresIn: '30d',
    });

    // Create session
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await Session.create({
      merchantId: merchant.id,
      token,
      expiresAt,
    });

    res.json({
      message: 'Login successful',
      token,
      merchant: {
        id: merchant.id,
        email: merchant.email,
        businessName: merchant.businessName,
        hasBlinkConfig: !!merchant.blinkApiKey,
        hasBTCPayConfig: !!merchant.btcpayApiKey,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/auth/logout
 * Logout (invalidate session)
 */
router.post('/logout', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      await Session.destroy({ where: { token } });
    }

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
