import type { ZodType } from 'zod';
import { auth } from './firebase';

interface RequestOptions {
  method?: 'GET' | 'POST';
  body?: unknown;
  auth?: boolean;
  signal?: AbortSignal;
}

export async function apiRequest<T>(path: string, schema: ZodType<T>, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  if (options.auth) {
    const token = await auth.currentUser?.getIdToken();
    if (!token) throw new Error('You must be signed in to do this');
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${import.meta.env.VITE_API_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal,
  });

  if (!res.ok) throw new Error(`Request failed (HTTP ${res.status})`); // never trust a response without checking ok
  return schema.parse(await res.json()); // runtime validation at the network boundary
}