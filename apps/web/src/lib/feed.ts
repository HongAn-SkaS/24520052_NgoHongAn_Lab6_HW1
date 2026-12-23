import type { Post } from '../types/post';

export type FeedPost = Post & { pending?: boolean };

/** Realtime event: prepend only if the _id is not already present. */
export function mergeIncoming(prev: FeedPost[], incoming: Post): FeedPost[] {
  return prev.some((p) => p._id === incoming._id) ? prev : [incoming, ...prev];
}

/** Initial fetch: keep anything newer that already arrived (e.g. via Pusher), then the fetched page. */
export function mergeInitial(prev: FeedPost[], initial: Post[]): FeedPost[] {
  const known = new Set(initial.map((p) => p._id));
  return [...prev.filter((p) => !known.has(p._id)), ...initial];
}

/** Swap the optimistic card for the server post without ever creating a duplicate. */
export function replaceOptimistic(prev: FeedPost[], tempId: string, real: Post): FeedPost[] {
  return mergeIncoming(removeById(prev, tempId), real);
}

export function removeById(prev: FeedPost[], id: string): FeedPost[] {
  return prev.filter((p) => p._id !== id);
}