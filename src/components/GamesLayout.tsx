import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import SiteBackground from './SiteBackground';

interface Props {
  title: string;
  backTo: string;
  backLabel: string;
  /** Trims the space around the content, for games that need the whole screen. */
  compact?: boolean;
  children: React.ReactNode;
}

const GamesLayout = ({ title, backTo, backLabel, compact, children }: Props) => {
  useEffect(() => {
    const previous = document.title;
    document.title = `${title} | Julius Incillo Jimenez, PhD`;
    window.scrollTo(0, 0);
    return () => {
      document.title = previous;
    };
  }, [title]);

  return (
    <div className="min-h-screen">
      <SiteBackground />
      <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur-sm">
        <div className={`container mx-auto flex items-center justify-between px-4 sm:px-6 ${compact ? 'py-2' : 'py-4'}`}>
          <Link to={backTo} className="flex items-center gap-2 text-sm text-foreground hover:underline sm:text-base">
            <ArrowLeft size={18} aria-hidden="true" />
            {backLabel}
          </Link>
          <h1 className="text-lg font-bold text-primary sm:text-2xl">{title}</h1>
        </div>
      </header>
      <main className={`container mx-auto ${compact ? 'px-2 py-2 sm:px-4' : 'px-4 py-8 sm:px-6 sm:py-12'}`}>{children}</main>
    </div>
  );
};

export default GamesLayout;
