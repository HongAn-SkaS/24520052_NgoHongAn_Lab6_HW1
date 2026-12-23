import { AuthPanel } from './components/AuthPanel';
import { useAuth } from './hooks/useAuth';

export default function App() {
  const { user, ready } = useAuth();

  return (
    <>
      <header className="app-header">
        <h1>#JusticeForHimassTanVuu Evidence Feed</h1>
        <AuthPanel user={user} ready={ready} />
      </header>
      <main id="feed" aria-label="Evidence feed" />
    </>
  );
}