import { AuthPanel } from './components/AuthPanel';
import { PostStream } from './components/PostStream';
import { StoriesStrip } from './components/StoriesStrip';
import { useAuth } from './hooks/useAuth';
import { useSocialFeed } from './hooks/useSocialFeed';
import { STORIES } from './types/story';

export default function App() {
  const { user, ready } = useAuth();
  const feed = useSocialFeed();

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
        <section id="feed" aria-labelledby="feed-heading" tabIndex={-1}>
          <h2 id="feed-heading">Evidence feed</h2>
          <PostStream posts={feed.posts} loading={feed.loading} error={feed.error} />
        </section>
      </main>
    </>
  );
}