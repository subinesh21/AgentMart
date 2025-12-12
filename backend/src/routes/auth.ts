import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { ethers } from 'ethers';
import { queryOne, query } from '../db/index.js';
import { AuthPayload } from '../types/index.js';

const router = Router();

interface NonceData {
  nonce: string;
  timestamp: number;
}

const nonces = new Map<string, NonceData>();
const NONCE_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

/**
 * POST /api/auth/sign-message
 * Generate a nonce message for wallet signature
 */
router.post('/sign-message', async (req: Request, res: Response) => {
  try {
    const { address } = req.body;

    if (!address || !ethers.isAddress(address)) {
      return res.status(400).json({ error: 'Invalid Ethereum address' });
    }

    const nonce = Math.random().toString(36).substring(2, 15);
    const timestamp = Date.now();
    nonces.set(address.toLowerCase(), { nonce, timestamp });

    const message = `Sign this message to authenticate with AgentMart\n\nNonce: ${nonce}\nTimestamp: ${new Date(timestamp).toISOString()}`;

    res.json({ message, nonce });
  } catch (error: any) {
    console.error('Sign message error:', error);
    res.status(500).json({ error: 'Failed to generate sign message' });
  }
});

/**
 * POST /api/auth/verify
 * Verify wallet signature and issue JWT
 */
router.post('/verify', async (req: Request, res: Response) => {
  try {
    const { address, signature } = req.body;

    if (!address || !signature) {
      return res.status(400).json({ error: 'Missing address or signature' });
    }

    const normalizedAddress = address.toLowerCase();

    const nonceData = nonces.get(normalizedAddress);
    if (!nonceData) {
      return res.status(400).json({ error: 'No nonce found. Request sign message first.' });
    }

    // Check if nonce has expired (more than 5 minutes old)
    if (Date.now() - nonceData.timestamp > NONCE_TIMEOUT_MS) {
      nonces.delete(normalizedAddress);
      return res.status(400).json({ error: 'Nonce expired. Request a new sign message.' });
    }

    const message = `Sign this message to authenticate with AgentMart\n\nNonce: ${nonceData.nonce}\nTimestamp: ${new Date(nonceData.timestamp).toISOString()}`;

    let recoveredAddress: string;
    try {
      recoveredAddress = ethers.verifyMessage(message, signature);
    } catch (error) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    if (recoveredAddress.toLowerCase() !== normalizedAddress) {
      return res.status(401).json({ error: 'Signature verification failed' });
    }

    nonces.delete(normalizedAddress);

    const existingUser = await queryOne('SELECT id FROM users WHERE address = ?', [normalizedAddress]);
    if (existingUser) {
      await query('UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE address = ?', [normalizedAddress]);
    } else {
      await query('INSERT INTO users (address, created_at, updated_at) VALUES (?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)', [normalizedAddress]);
    }

    const payload: AuthPayload = { address: normalizedAddress };
    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({ token, address: normalizedAddress });
  } catch (error: any) {
    console.error('Verify error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

/**
 * Middleware: Verify JWT token
 */
export function authenticateToken(req: Request, res: Response, next: Function) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'your-secret-key'
    ) as AuthPayload;

    (req as any).user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
}

export default router;
