import { AuthPanel } from './components/AuthPanel';
import { EvidenceUploadForm } from './components/EvidenceUploadForm';
import { PostStream } from './components/PostStream';
import { StoriesStrip } from './components/StoriesStrip';
import { useAuth } from './hooks/useAuth';
import { useSocialFeed } from './hooks/useSocialFeed';
import { STORIES } from './types/story';

export default function App() {
  const { user, ready } = useAuth();
  const feed = useSocialFeed();
  const username = user?.displayName ?? user?.email?.split('@')[0] ?? 'anonymous';

  return (
    <>
      <a className="skip-link" href="#feed">
        Skip to feed
      </a>
      <header className="app-header">
        <h1>#JusticeForHimassTanVuu Evidence Feed</h1>
        <AuthPanel user={user} ready={ready} />
      </header>
      <main>
        <StoriesStrip stories={STORIES} />
        {user ? (
          <EvidenceUploadForm
            authorUid={user.uid}
            username={username}
            onOptimisticAdd={feed.addOptimistic}
            onConfirmed={feed.confirmOptimistic}
            onRollback={feed.rollbackOptimistic}
          />
        ) : (
          <p>Sign in to submit evidence.</p>
        )}
        <section id="feed" aria-labelledby="feed-heading" tabIndex={-1}>
          <h2 id="feed-heading">Evidence feed</h2>
          <PostStream posts={feed.posts} loading={feed.loading} error={feed.error} />
        </section>
      </main>
    </>
  );
}