import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { Session } from '../models/Session';
import { Merchant } from '../models/Merchant';

const JWT_SECRET = process.env.JWT_SECRET || '';

if (!JWT_SECRET) {
  console.error('WARNING: JWT_SECRET environment variable is not defined');
}

export interface AuthRequest extends Request {
  merchant?: Merchant;
  merchantId?: string;
}

/**
 * Middleware to authenticate JWT tokens
 */
export async function authenticateToken(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      res.status(401).json({ error: 'Access token required' });
      return;
    }

    // Verify JWT
    const decoded = jwt.verify(token, JWT_SECRET as string) as JwtPayload & { merchantId: string };

    // Check if session exists in database
    const session = await Session.findOne({
      where: {
        token,
        merchantId: decoded.merchantId,
      },
    });

    if (!session) {
      res.status(401).json({ error: 'Invalid or expired token' });
      return;
    }

    // Check if session expired
    if (new Date() > session.expiresAt) {
      await session.destroy();
      res.status(401).json({ error: 'Token expired' });
      return;
    }

    // Get merchant details
    const merchant = await Merchant.findByPk(decoded.merchantId);

    if (!merchant || !merchant.isActive) {
      res.status(401).json({ error: 'Merchant account not found or inactive' });
      return;
    }

    // Attach merchant to request
    req.merchant = merchant;
    req.merchantId = merchant.id;

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(403).json({ error: 'Invalid token' });
  }
}
