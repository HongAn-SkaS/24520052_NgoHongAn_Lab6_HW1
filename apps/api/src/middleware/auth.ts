import type { NextFunction, Request, Response } from 'express';
import { adminAuth } from '../lib/firebase.js';

declare global {
  namespace Express {
    interface Request {
      user?: { uid: string; username: string };
    }
  }
}

export async function verifyFirebaseToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing bearer token' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(header.slice('Bearer '.length));
    const username =
      typeof decoded.name === 'string' ? decoded.name : (decoded.email?.split('@')[0] ?? 'anonymous');
    req.user = { uid: decoded.uid, username }; // never expose the full email publicly
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}