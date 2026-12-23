import { describe, expect, it } from 'vitest';
import { MAX_UPLOAD_BYTES, SignRequestSchema } from './media.js';

describe('SignRequestSchema', () => {
  it('accepts an allowed MIME type within the size limit', () => {
    expect(SignRequestSchema.safeParse({ mimeType: 'image/webp', size: 1000 }).success).toBe(true);
  });

  it('rejects payloads above 5 MB', () => {
    expect(SignRequestSchema.safeParse({ mimeType: 'image/png', size: MAX_UPLOAD_BYTES + 1 }).success).toBe(false);
  });

  it('rejects non-image MIME types', () => {
    expect(SignRequestSchema.safeParse({ mimeType: 'application/pdf', size: 1000 }).success).toBe(false);
  });
});