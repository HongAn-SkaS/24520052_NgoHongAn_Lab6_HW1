import { describe, expect, it } from 'vitest';
import { validateImageFile } from './media';
import { PostSchema } from './post';

const valid = {
  _id: '665f1c2e9b1e8a0012345678',
  authorUid: 'u1',
  username: 'tester',
  caption: 'hello',
  mediaUrl: 'https://res.cloudinary.com/demo/image/upload/a.jpg',
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('PostSchema', () => {
  it('accepts a valid post and strips unknown Mongo fields', () => {
    const parsed = PostSchema.parse({ ...valid, __v: 0 });
    expect('__v' in parsed).toBe(false);
  });

  it('rejects an invalid media URL', () => {
    expect(PostSchema.safeParse({ ...valid, mediaUrl: 'not-a-url' }).success).toBe(false);
  });
});

describe('validateImageFile', () => {
  it('accepts a small PNG', () => {
    expect(validateImageFile(new File([new Uint8Array(10)], 'a.png', { type: 'image/png' }))).toBeNull();
  });

  it('rejects a PDF', () => {
    expect(validateImageFile(new File([new Uint8Array(10)], 'a.pdf', { type: 'application/pdf' }))).not.toBeNull();
  });

  it('rejects a file over 5 MB', () => {
    const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'big.png', { type: 'image/png' });
    expect(validateImageFile(big)).not.toBeNull();
  });
});