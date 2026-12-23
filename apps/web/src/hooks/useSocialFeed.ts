import Pusher from 'pusher-js';
import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import {
  mergeIncoming,
  mergeInitial,
  removeById,
  replaceOptimistic,
  type FeedPost,
} from '../lib/feed';
import { PostListSchema, PostSchema, type Post } from '../types/post';

export function useSocialFeed() {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initial load, with AbortController cleanup
  useEffect(() => {
    const controller = new AbortController();
    apiRequest('/api/v2/posts', PostListSchema, { signal: controller.signal })
      .then((initial) => setPosts((prev) => mergeInitial(prev, initial)))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Failed to load the feed');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  // Real-time delta sync: ONE subscription for the component lifetime, fully torn down on unmount
  useEffect(() => {
    const pusher = new Pusher(import.meta.env.VITE_PUSHER_KEY, {
      cluster: import.meta.env.VITE_PUSHER_CLUSTER,
    });
    const channel = pusher.subscribe('posts');

    channel.bind('inserted', (raw: unknown) => {
      const parsed = PostSchema.safeParse(raw); // never trust a websocket payload
      if (!parsed.success) return;
      setPosts((prev) => mergeIncoming(prev, parsed.data)); // dedupe by _id
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe('posts');
      pusher.disconnect();
    };
  }, []);

  const addOptimistic = useCallback((post: FeedPost) => setPosts((prev) => [post, ...prev]), []);
  const confirmOptimistic = useCallback(
    (tempId: string, real: Post) => setPosts((prev) => replaceOptimistic(prev, tempId, real)),
    [],
  );
  const rollbackOptimistic = useCallback((tempId: string) => setPosts((prev) => removeById(prev, tempId)), []);

  return { posts, loading, error, addOptimistic, confirmOptimistic, rollbackOptimistic };
}