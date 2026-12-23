import type { DecodedIdToken } from 'firebase-admin/auth';
import type { NextFunction, Request, Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../lib/firebase.js', () => ({ adminAuth: { verifyIdToken: vi.fn() } }));

import { adminAuth } from '../lib/firebase.js';
import { verifyFirebaseToken } from './auth.js';

function createReq(authorization?: string): Request {
  return { headers: authorization ? { authorization } : {} } as unknown as Request;
}

function createRes() {
  const res = { status: vi.fn(), json: vi.fn() };
  res.status.mockReturnValue(res);
  return res;
}

describe('verifyFirebaseToken', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 401 when the Authorization header is missing', async () => {
    const res = createRes();
    const next = vi.fn();
    await verifyFirebaseToken(createReq(), res as unknown as Response, next as NextFunction);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 when the token is invalid', async () => {
    vi.mocked(adminAuth.verifyIdToken).mockRejectedValue(new Error('bad token'));
    const res = createRes();
    const next = vi.fn();
    await verifyFirebaseToken(createReq('Bearer nope'), res as unknown as Response, next as NextFunction);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('calls next() and sets req.user for a valid token', async () => {
    vi.mocked(adminAuth.verifyIdToken).mockResolvedValue({ uid: 'u1', email: 'a@b.c' } as unknown as DecodedIdToken);
    const req = createReq('Bearer good');
    const res = createRes();
    const next = vi.fn();
    await verifyFirebaseToken(req, res as unknown as Response, next as NextFunction);
    expect(next).toHaveBeenCalledOnce();
    expect(req.user).toEqual({ uid: 'u1', username: 'a' });
  });
});