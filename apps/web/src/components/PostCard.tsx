import { useState } from 'react';
import type { FeedPost } from '../lib/feed';

export interface PostProps {
  post: FeedPost;
}

export function PostCard({ post }: PostProps) {
  const [liked, setLiked] = useState(false);
  const [verified, setVerified] = useState(false);
  const [shared, setShared] = useState(false);

  async function handleShare() {
    const url = `${window.location.origin}${window.location.pathname}#post-${post._id}`;
    try {
      await navigator.clipboard.writeText(url);
      setShared(true);
    } catch {
      setShared(false);
    }
  }

  return (
    <article id={`post-${post._id}`} className="post" aria-busy={post.pending === true}>
      <header className="post__header">
        <h3>{post.username}</h3>
        <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleString()}</time>
      </header>
      <img
        className="post__media"
        src={post.mediaUrl}
        alt={`Evidence submitted by ${post.username}: ${post.caption}`}
        loading="lazy"
      />
      <p>{post.caption}</p>

      {post.pending ? (
        <p role="status" className="post__pending">
          Uploading…
        </p>
      ) : (
        <div className="post__actions">
          <button
            type="button"
            aria-pressed={liked}
            aria-label={liked ? 'Unlike this post' : 'Like this post'}
            onClick={() => setLiked((v) => !v)}
          >
            {liked ? 'Liked' : 'Like'}
          </button>
          <button
            type="button"
            aria-pressed={verified}
            aria-label={verified ? 'Remove verification from this evidence' : 'Verify this evidence'}
            onClick={() => setVerified((v) => !v)}
          >
            {verified ? 'Verified' : 'Verify'}
          </button>
          <button
            type="button"
            aria-pressed={shared}
            aria-label={shared ? 'Post link copied to clipboard' : 'Copy a link to this post'}
            onClick={() => void handleShare()}
          >
            {shared ? 'Link copied' : 'Share'}
          </button>
        </div>
      )}
    </article>
  );
}