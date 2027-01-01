import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Gamepad2, GraduationCap, PenLine } from 'lucide-react';
import SiteBackground from '../components/SiteBackground';
import { inApp } from '@/lib/app';

/** Chrome's offer to install. Not in TypeScript's own types, as other browsers do not have it. */
interface InstallPrompt extends Event {
  prompt(): Promise<unknown>;
}

const card =
  'flex items-center gap-4 rounded-lg border bg-card p-5 text-card-foreground shadow-lg transition-shadow hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

/**
 * The first screen of the Android app (android/), and the page people add to their Home screen.
 * Only this page names the manifest, so that the profile site does not offer itself as an app.
 */
const AppHome = () => {
  const [install, setInstall] = useState<InstallPrompt | null>(null);
  const [board, setBoard] = useState('/board');

  // Students join a class with its room code. An instructor signed in to ADAL goes straight to their own boards.
  useEffect(() => {
    fetch('/ADAL/api/session')
      .then((response) => response.json())
      .then(({ user }) => {
        if (user?.role === 'teacher' || user?.role === 'admin') setBoard('/ADAL/whiteboard');
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const previous = document.title;
    document.title = 'ADAL and JuJu’s Games';
    const links = [
      ['manifest', '/app.webmanifest'],
      ['apple-touch-icon', '/icons/app-180.png'],
    ].map(([rel, href]) => {
      const link = document.createElement('link');
      link.rel = rel;
      link.href = href;
      document.head.append(link);
      return link;
    });
    const offer = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallPrompt);
    };
    const installed = () => setInstall(null);
    window.addEventListener('beforeinstallprompt', offer);
    window.addEventListener('appinstalled', installed);
    return () => {
      document.title = previous;
      links.forEach((link) => link.remove());
      window.removeEventListener('beforeinstallprompt', offer);
      window.removeEventListener('appinstalled', installed);
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <SiteBackground />
      <main className="w-full max-w-md space-y-4">
        <h1 className="mb-6 text-center text-3xl font-bold text-white">ADAL and JuJu’s Games</h1>
        {/* A plain link: ADAL is a site of its own. */}
        <a href="/ADAL/" className={card}>
          <GraduationCap size={36} className="shrink-0 text-primary" aria-hidden="true" />
          <span className="flex-1">
            <span className="block text-xl font-bold">ADAL</span>
            <span className="block text-muted-foreground">Your subjects, lessons, quizzes and work.</span>
          </span>
          <ChevronRight className="shrink-0 text-muted-foreground" aria-hidden="true" />
        </a>
        <a href={board} className={card}>
          <PenLine size={36} className="shrink-0 text-primary" aria-hidden="true" />
          <span className="flex-1">
            <span className="block text-xl font-bold">Whiteboard</span>
            <span className="block text-muted-foreground">Join your class and watch the board live.</span>
          </span>
          <ChevronRight className="shrink-0 text-muted-foreground" aria-hidden="true" />
        </a>
        <Link to="/games" className={card}>
          <Gamepad2 size={36} className="shrink-0 text-primary" aria-hidden="true" />
          <span className="flex-1">
            <span className="block text-xl font-bold">Games</span>
            <span className="block text-muted-foreground">Word games, Basin Blocks and the rankings.</span>
          </span>
          <ChevronRight className="shrink-0 text-muted-foreground" aria-hidden="true" />
        </Link>
        {!inApp() && (
          <section className="rounded-lg bg-background/90 p-4 text-sm text-foreground">
            <h2 className="font-bold">Put this on your phone</h2>
            {install ? (
              <button
                type="button"
                onClick={() => install.prompt().finally(() => setInstall(null))}
                className="mt-3 w-full rounded-md bg-primary px-4 py-3 font-semibold text-primary-foreground"
              >
                Add to Home screen
              </button>
            ) : (
              <ul className="mt-1 space-y-1 text-muted-foreground">
                <li>Android: in Chrome, open the ⋮ menu and choose Add to Home screen.</li>
                <li>iPhone: in Safari, tap Share, then Add to Home Screen.</li>
              </ul>
            )}
          </section>
        )}
        <p className="text-center text-sm">
          <Link to="/report" className="rounded bg-background/90 px-3 py-2 text-foreground underline">Report a problem</Link>
        </p>
      </main>
    </div>
  );
};

export default AppHome;
