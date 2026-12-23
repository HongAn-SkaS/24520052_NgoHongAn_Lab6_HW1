import { describe, expect, it } from 'vitest';
import { mergeIncoming, mergeInitial, removeById, replaceOptimistic, type FeedPost } from './feed';

const make = (id: string): FeedPost => ({
  _id: id,
  authorUid: 'u1',
  username: 'tester',
  caption: `caption ${id}`,
  mediaUrl: 'https://res.cloudinary.com/demo/image/upload/a.jpg',
  createdAt: '2026-01-01T00:00:00.000Z',
});

describe('feed state helpers', () => {
  it('prepends a new post from a realtime event', () => {
    const next = mergeIncoming([make('a')], make('b'));
    expect(next.map((p) => p._id)).toEqual(['b', 'a']);
  });

  it('ignores a realtime event whose _id already exists (dedupe)', () => {
    const prev = [make('a')];
    expect(mergeIncoming(prev, make('a'))).toBe(prev);
  });

  it('replaces an optimistic card without duplicating when Pusher was faster', () => {
    const prev: FeedPost[] = [make('real'), { ...make('optimistic-1'), pending: true }];
    const next = replaceOptimistic(prev, 'optimistic-1', make('real'));
    expect(next.map((p) => p._id)).toEqual(['real']);
  });

  it('replaces an optimistic card with the server post', () => {
    const prev: FeedPost[] = [{ ...make('optimistic-1'), pending: true }];
    const next = replaceOptimistic(prev, 'optimistic-1', make('real'));
    expect(next.map((p) => p._id)).toEqual(['real']);
    expect(next[0]?.pending).toBeUndefined();
  });

  it('rolls back an optimistic card', () => {
    expect(removeById([make('a'), make('b')], 'a').map((p) => p._id)).toEqual(['b']);
  });

  it('keeps newer realtime posts in front of the initial page', () => {
    const next = mergeInitial([make('new')], [make('b'), make('a')]);
    expect(next.map((p) => p._id)).toEqual(['new', 'b', 'a']);
  });
});