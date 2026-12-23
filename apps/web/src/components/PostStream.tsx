import type { FeedPost } from '../lib/feed';
import { PostCard } from './PostCard';

interface PostStreamProps {
  posts: FeedPost[];
  loading: boolean;
  error: string | null;
}

export function PostStream({ posts, loading, error }: PostStreamProps) {
  if (loading) return <p role="status">Loading feed…</p>;
  if (error) return <p role="alert" className="error">{error}</p>;
  if (posts.length === 0) return <p>No evidence has been submitted yet.</p>;

  return (
    <ol className="stream" aria-label="Evidence posts">
      {posts.map((post) => (
        <li key={post._id}>
          <PostCard post={post} />
        </li>
      ))}
    </ol>
  );
}