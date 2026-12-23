import { readFileSync } from 'node:fs';
import path from 'node:path';
import { cert, getApps, initializeApp, type ServiceAccount } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { env } from '../config/env.js';

// Resolved from the API working directory (apps/api when started with `npm run dev`).
const serviceAccountPath = path.resolve(process.cwd(), env.FIREBASE_SERVICE_ACCOUNT_PATH);
const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8')) as ServiceAccount;

if (getApps().length === 0) {
  initializeApp({ credential: cert(serviceAccount) });
}

export const adminAuth = getAuth();