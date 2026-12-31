import React, { useEffect, useState } from 'react';
import { Lock, Star } from 'lucide-react';
import GamesLayout from '../components/GamesLayout';
import { Button } from '@/components/ui/button';
import PlayField, { ITEM_ICONS, ITEM_NAMES } from '@/games/basin-blocks/PlayField';
import { newGame, starsFor, type Game, type Move } from '@/games/basin-blocks/engine';
import { LEVELS, REGIONS, type Item } from '@/games/basin-blocks/levels';
import { load, store } from '@/games/basin-blocks/storage';

type View = 'map' | 'adventure' | 'endless';

const ITEMS: Item[] = ['water', 'seed', 'sun'];
const regionOf = (level: number) => {
  let first = 0;
  return REGIONS.find((r) => (first += r.levels.length) > level)!;
};

const Stars = ({ count, size = 14 }: { count: number; size?: number }) => (
  <span className="flex justify-center gap-0.5" aria-hidden="true">
    {[1, 2, 3].map((n) => (
      <Star key={n} size={size} className={n <= count ? 'fill-amber-500 text-amber-600' : 'text-muted-foreground/50'} />
    ))}
  </span>
);

const Goals = ({ game }: { game: Game }) => {
  if (game.level === null) return null;
  const { goal } = LEVELS[game.level];
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Goals">
      {goal.score !== undefined && (
        <li className="rounded-md border bg-background px-2.5 py-1 text-sm font-semibold tabular-nums">
          Score {Math.min(game.score, goal.score)}/{goal.score}
        </li>
      )}
      {ITEMS.filter((kind) => goal[kind]).map((kind) => {
        const Icon = ITEM_ICONS[kind];
        return (
          <li key={kind} className="flex items-center gap-1 rounded-md border bg-background px-1.5 sm:px-2.5 py-1 text-sm font-semibold tabular-nums">
            <Icon size={16} aria-hidden="true" />
            <span className="sr-only">{ITEM_NAMES[kind]}</span>
            {Math.min(game.got[kind], goal[kind]!)}/{goal[kind]}
          </li>
        );
      })}
    </ul>
  );
};

const BasinBlocks = () => {
  const [save, setSave] = useState(load);
  const [view, setView] = useState<View>('map');

  useEffect(() => store(save), [save]);

  const game = view === 'map' ? null : save[view];
  const total = save.stars.reduce((a, b) => a + b, 0);
  const isOpen = (level: number) => level === 0 || save.stars[level - 1] > 0;

  const openLevel = (level: number) => {
    // Return to a level in progress; otherwise start it fresh.
    if (save.adventure?.level !== level || save.adventure.status !== 'playing') {
      setSave({ ...save, adventure: newGame(level) });
    }
    setView('adventure');
    window.scrollTo(0, 0);
  };

  const openEndless = () => {
    if (save.endless?.status !== 'playing') setSave({ ...save, endless: newGame(null) });
    setView('endless');
    window.scrollTo(0, 0);
  };

  const restart = () => {
    if (view === 'adventure' && game) setSave({ ...save, adventure: newGame(game.level) });
    if (view === 'endless') setSave({ ...save, endless: newGame(null) });
  };

  const onMove = ({ game: next }: Move) => {
    if (next.level === null) {
      setSave({ ...save, endless: next, bestEndless: Math.max(save.bestEndless, next.score) });
    } else {
      const stars = save.stars.map((n, i) => (i === next.level ? Math.max(n, starsFor(next)) : n));
      setSave({ ...save, adventure: next, stars });
    }
  };

  const map = () => {
    let level = 0;
    return (
      <>
        <p>
          Fit blocks on the board and fill whole rows or columns to clear them. Collect what each level asks for and
          follow the river down to the sea.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button type="button" variant="outline" onClick={openEndless}>
            {save.endless?.status === 'playing' ? 'Continue endless' : 'Play endless'}
          </Button>
          <span className="text-sm text-muted-foreground">
            Endless best: {save.bestEndless} | Stars: {total}/{LEVELS.length * 3}
          </span>
        </div>
        <ol className="mt-6 space-y-6">
          {REGIONS.map((region) => (
            <li key={region.name}>
              <h2 className="text-lg font-bold">{region.name}</h2>
              <p className="text-sm text-muted-foreground">{region.fact}</p>
              <div className="relative mt-3">
                <span className="absolute inset-x-6 top-1/2 h-2 -translate-y-1/2 rounded-full bg-[#7cc4ee]" aria-hidden="true" />
                <ol className="relative grid grid-cols-4 gap-3">
                  {region.levels.map(() => {
                    const i = level++;
                    const open = isOpen(i);
                    const current = open && !save.stars[i];
                    return (
                      <li key={i}>
                        <button
                          type="button"
                          disabled={!open}
                          onClick={() => openLevel(i)}
                          aria-label={`Level ${i + 1}, ${open ? `${save.stars[i]} of 3 stars` : 'locked'}`}
                          className={`flex h-16 w-full flex-col items-center justify-center gap-1 rounded-lg border-2 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                            current
                              ? 'border-primary bg-primary text-primary-foreground hover:bg-primary/90'
                              : open
                                ? 'bg-background hover:border-primary'
                                : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          <span className="text-lg leading-none">{i + 1}</span>
                          {current ? (
                            <span className="text-xs font-semibold">Play</span>
                          ) : open ? (
                            <Stars count={save.stars[i]} />
                          ) : (
                            <Lock size={14} aria-hidden="true" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-muted-foreground">Your progress is kept in this browser only.</p>
      </>
    );
  };

  const result = (g: Game) => {
    const won = g.status === 'won';
    const last = g.level === LEVELS.length - 1;
    const stars = starsFor(g);
    return (
      <div className="mx-auto mb-3 max-w-[26rem] rounded-md border bg-secondary p-4 text-center">
        <div role="status">
          {won && <Stars count={stars} size={28} />}
          <p className="mt-1 text-lg font-bold">
            {won ? (last ? 'You reached the sea!' : `Level ${g.level! + 1} complete`) : 'No room left'}
          </p>
          <p className="text-sm">
            {won
              ? `${stars} of 3 stars, using ${g.placed} pieces.${
                  stars < 3 ? ` Use ${LEVELS[g.level!].stars[0]} or fewer for three stars.` : ''
                }`
              : `None of the remaining pieces fit. Score: ${g.score}.`}
          </p>
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {won && !last && <Button type="button" onClick={() => openLevel(g.level! + 1)}>Next level</Button>}
          <Button type="button" variant={won && !last ? 'outline' : 'default'} onClick={restart}>
            {won ? 'Play again' : 'Try again'}
          </Button>
        </div>
      </div>
    );
  };

  return (
    <GamesLayout title="Basin Blocks" backTo="/games" backLabel="Games">
      <div className="mx-auto max-w-2xl rounded-lg border bg-card p-3 text-card-foreground shadow-lg sm:p-8">
        {!game ? (
          <div className="p-2 sm:p-0">{map()}</div>
        ) : (
          <>
            <div className="mx-auto mb-3 max-w-[26rem]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold">
                  {game.level === null ? 'Endless' : `Level ${game.level + 1}`}
                  {game.level !== null && <span className="max-[359px]:hidden">: {regionOf(game.level).name}</span>}
                </h2>
                <div className="flex gap-2">
                  <Button type="button" size="sm" variant="outline" onClick={() => setView('map')}>Map</Button>
                  <Button type="button" size="sm" variant="outline" onClick={restart}>Restart</Button>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-x-1 gap-y-2">
                <Goals game={game} />
                <p className="text-sm text-muted-foreground">
                  {game.level === null ? `Score: ${game.score} | Best: ${save.bestEndless}` : `Pieces: ${game.placed}`}
                </p>
              </div>
            </div>
            {game.status !== 'playing' && result(game)}
            <PlayField key={view + game.level} game={game} onMove={onMove} />
            <p className="mx-auto mt-3 max-w-[26rem] text-sm text-muted-foreground">
              Drag a piece onto the board, or tap a piece and then a square. Pieces do not rotate.
              {game.board.some((b) => b?.rock) && ' Cracked grey rocks take two clears.'}
            </p>
          </>
        )}
      </div>
    </GamesLayout>
  );
};

export default BasinBlocks;
