import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import SiteBackground from './SiteBackground';
import AccountNotice from '@/games/AccountNotice';
import type { Player } from '@/games/account';

interface Props {
  title: string;
  backTo: string;
  backLabel: string;
  /**
   * Fits the page to the screen and stops it from scrolling, for games played by dragging.
   * Only elements marked data-scroll still scroll, inside themselves.
   */
  locked?: boolean;
  /** From useAccount, on pages where people play or are ranked. Shows what the player still has to answer. */
  account?: { player: Player | null; accept: (player: Player) => void };
  children: React.ReactNode;
}

const GamesLayout = ({ title, backTo, backLabel, locked, account, children }: Props) => {
  useEffect(() => {
    const previous = document.title;
    document.title = `${title} | Julius Incillo Jimenez, PhD`;
    window.scrollTo(0, 0);
    return () => {
      document.title = previous;
    };
  }, [title]);

  useEffect(() => {
    if (!locked) return;
    const root = document.documentElement;
    const previous = root.style.cssText;
    root.style.overflow = 'hidden';
    root.style.overscrollBehavior = 'none';
    // Phones can still drag or bounce a page that has nothing to scroll, unless the touch itself is cancelled.
    const hold = (e: TouchEvent) => {
      const area = (e.target as Element).closest?.('[data-scroll]');
      if (e.cancelable && !(area && area.scrollHeight > area.clientHeight)) e.preventDefault();
    };
    document.addEventListener('touchmove', hold, { passive: false });
    return () => {
      root.style.cssText = previous;
      document.removeEventListener('touchmove', hold);
    };
  }, [locked]);

  return (
    <div className={locked ? 'fixed inset-0 flex flex-col overflow-hidden' : 'min-h-screen'}>
      <SiteBackground />
      {account?.player && <AccountNotice player={account.player} onChange={account.accept} />}
      <header className={`z-10 border-b bg-background/90 backdrop-blur-sm ${locked ? 'shrink-0' : 'sticky top-0'}`}>
        <div className={`container mx-auto flex items-center justify-between px-4 sm:px-6 ${locked ? 'py-1.5' : 'py-4'}`}>
          <Link to={backTo} className="flex items-center gap-2 text-sm text-foreground hover:underline sm:text-base">
            <ArrowLeft size={18} aria-hidden="true" />
            {backLabel}
          </Link>
          <h1 className="text-lg font-bold text-primary sm:text-2xl">{title}</h1>
        </div>
      </header>
      <main className={locked ? 'min-h-0 w-full flex-1 p-2' : 'container mx-auto px-4 py-8 sm:px-6 sm:py-12'}>{children}</main>
    </div>
  );
};

export default GamesLayout;
