import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Lock, Star } from 'lucide-react';
import GamesLayout from '../components/GamesLayout';
import { Button } from '@/components/ui/button';
import PlayField, { ITEM_ICONS, ITEM_NAMES } from '@/games/basin-blocks/PlayField';
import { newGame, starsFor, type Game, type Move } from '@/games/basin-blocks/engine';
import { CHAPTERS, LEVELS, REGIONS, SECRET_START, type Item } from '@/games/basin-blocks/levels';
import Ranking from '@/games/basin-blocks/Ranking';
import type { Board } from '@/games/RankingTable';
import {
  clear, hasProgress, lastOwner, load, rememberOwner, store, withGuest, withMove, withPlayer, type Run, type Save,
} from '@/games/basin-blocks/storage';
import AccountPanel from '@/games/AccountPanel';
import { ApiError, api, takeReturn, useAccount, type Player, type Rank } from '@/games/account';

type View = 'map' | 'ranking' | 'account' | 'adventure' | 'endless';

const TABS: [View, string][] = [['map', 'Levels'], ['ranking', 'Ranking'], ['account', 'Account']];
/** Placements per request; the server accepts no more. */
const BATCH = 30;
const RETRY_MS = 30_000;

/** Sends a finished game for the server to replay. */
async function send(run: Run) {
  for (let from = 0; from < run.moves.length; from += BATCH) {
    await api('run', { level: run.level, seed: run.seed, from, moves: run.moves.slice(from, from + BATCH) });
  }
}

const ITEMS: Item[] = ['water', 'seed', 'sun'];
const regionOf = (level: number) => {
  let first = 0;
  return REGIONS.find((r) => (first += r.levels.length) > level)!;
};

/** Each chapter with the number of levels before it. */
const PAGES = CHAPTERS.map((chapter, i) => ({
  ...chapter,
  first: CHAPTERS.slice(0, i).reduce((n, c) => n + c.regions.reduce((m, r) => m + r.levels.length, 0), 0),
  count: chapter.regions.reduce((n, r) => n + r.levels.length, 0),
}));
const pageOf = (level: number) => PAGES.findIndex((p) => level < p.first + p.count);

const rankText = (rank: Rank | null) => (rank ? `Rank ${rank.place} of ${rank.total}` : 'Not ranked');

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
  const account = useAccount();
  const { player, state, accept, refresh } = account;
  const [{ owner, save }, setData] = useState<{ owner: string | null; save: Save }>(() => {
    const last = lastOwner();
    return { owner: last, save: load(last) };
  });
  // ADAL sends its students here with #adal, to join the ranking with that account.
  const [fromAdal] = useState(() => window.location.hash === '#adal');
  const [view, setView] = useState<View>(fromAdal || window.location.hash === '#account' ? 'account' : 'map');
  /** The chapter shown on the map; null follows the player's progress. */
  const [picked, setPicked] = useState<number | null>(null);
  const [board, setBoard] = useState<Board>('levels');
  const [sent, setSent] = useState(0);
  const sending = useRef(false);
  /** Who was signed in before the last change, to recognize them under a new name. */
  const lastId = useRef<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const update = useCallback(
    (change: (save: Save) => Save) => setData((d) => ({ ...d, save: change(d.save) })),
    [],
  );

  const navigate = useNavigate();
  useEffect(() => {
    if (!fromAdal) return;
    const back = takeReturn();
    if (back) navigate(`${back}#adal`, { replace: true });
    else window.history.replaceState(window.history.state, '', window.location.pathname);
  }, [fromAdal, navigate]);

  useEffect(() => store(owner, save), [owner, save]);

  const switchTo = useCallback((next: Player | null, addGuestScores: boolean) => {
    const name = next?.name ?? null;
    let nextSave = load(name);
    if (next) {
      if (addGuestScores) {
        nextSave = withGuest(nextSave, load(null));
        clear(null);
      }
      nextSave = withPlayer(nextSave, next);
    }
    rememberOwner(name);
    setData({ owner: name, save: nextSave });
  }, []);

  // Follow the server's answer about who is signed in here.
  useEffect(() => {
    if (state === 'player' && player && player.name !== owner) {
      // The same player under another name: the administrator replaced it, or they have just chosen a new one.
      const renamed = owner && (owner.toLowerCase() === player.signIn || lastId.current === player.id);
      if (renamed) {
        store(player.name, save);
        clear(owner);
      }
      switchTo(player, false);
    }
    else if (state === 'player' && player) update((s) => withPlayer(s, player));
    else if (state === 'guest' && owner) switchTo(null, false);
    lastId.current = player?.id ?? null;
    // Only when the answer changes, not on every move.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, player]);

  // Send finished games. An endless game in progress waits until the player leaves or ends it.
  const waiting = save.runs.find((r) => !(r.level === null && view === 'endless' && save.endless?.seed === r.seed && save.endless.status === 'playing'));
  useEffect(() => {
    if (!waiting || sending.current || !player || player.suspended || player.name !== owner) return;
    sending.current = true;
    const drop = () => {
      // Cleared first, so that dropping this run starts the next one.
      sending.current = false;
      update((s) => ({ ...s, runs: s.runs.filter((r) => r.seed !== waiting.seed || r.moves.length !== waiting.moves.length) }));
    };
    send(waiting)
      .then(async () => {
        setFailed(false);
        // The server's record first, so the game never looks missing from the ranking in between.
        await refresh();
        drop();
      })
      .catch((e: ApiError) => {
        // A game the server rejects will never count. Anything else is kept for the next visit.
        if (e.status === 400 || e.status === 422) drop();
        else setFailed(true);
        sending.current = false;
        if (e.status === 401) refresh();
      })
      .finally(() => setSent((n) => n + 1));
  }, [waiting, player, owner, update, refresh, attempt]);

  useEffect(() => {
    if (!failed) return;
    const timer = window.setInterval(() => setAttempt((n) => n + 1), RETRY_MS);
    return () => window.clearInterval(timer);
  }, [failed]);

  // Bests on this device that the ranking does not have and that are not on their way there: games from
  // before the ranking opened kept no record of their moves, so the server cannot check them.
  const signedIn = state === 'player' && !!player && player.name === owner;
  const queued = (level: number | null) => save.runs.some((r) => r.level === level);
  const unranked = signedIn ? LEVELS.map((_, i) => i).filter((i) => save.stars[i] > (player.stars[i] ?? 0) && !queued(i)) : [];
  const unrankedEndless = signedIn && save.bestEndless > player.bestEndless && !queued(null);

  const game = view === 'adventure' || view === 'endless' ? save[view] : null;
  const total = save.stars.reduce((a, b) => a + b, 0);
  // Nothing on the page hints at the secret levels before they are reached.
  const found = save.stars[SECRET_START - 1] > 0;
  const pages = found ? PAGES : PAGES.filter((p) => p.first < SECRET_START);
  const levelCount = found ? LEVELS.length : SECRET_START;
  const isOpen = (level: number) => level === 0 || save.stars[level - 1] > 0;

  const openLevel = (level: number) => {
    // Return to a level in progress; otherwise start it fresh.
    // One that cannot be ranked is started fresh for a signed-in player.
    if (save.adventure?.level !== level || save.adventure.status !== 'playing' || (player && !save.adventure.moves)) {
      const adventure = newGame(level);
      update((s) => ({ ...s, adventure }));
    }
    setPicked(pageOf(level));
    setView('adventure');
  };

  const startEndless = () => {
    const endless = newGame(null);
    update((s) => ({ ...s, endless }));
  };

  const openEndless = () => {
    if (save.endless?.status !== 'playing') startEndless();
    setView('endless');
  };

  const restart = () => {
    if (view === 'endless') startEndless();
    else if (game) {
      const adventure = newGame(game.level);
      update((s) => ({ ...s, adventure }));
    }
  };

  const onMove = ({ game: next }: Move) => update((s) => withMove(s, next));

  const map = () => {
    const next = save.stars.findIndex((n) => !n);
    const page = Math.min(picked ?? pageOf(next < 0 ? LEVELS.length - 1 : next), pages.length - 1);
    let level = PAGES[page].first;
    return (
      <div className="flex h-full flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <Button type="button" size="sm" onClick={openEndless}>
            {save.endless?.status === 'playing' ? 'Continue endless' : 'Play endless'}
          </Button>
          {signedIn ? (
            <button
              type="button"
              className="rounded text-right text-sm leading-tight text-muted-foreground hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              onClick={() => {
                setBoard('levels');
                setView('ranking');
              }}
            >
              <span className="block">Stars: {total}/{levelCount * 3} | {rankText(player.ranks.levels)}</span>
              <span className="block">Endless: {save.bestEndless} | {rankText(player.ranks.endless)}</span>
            </button>
          ) : (
            <span className="text-right text-sm text-muted-foreground">
              Best: {save.bestEndless} | Stars: {total}/{levelCount * 3}
            </span>
          )}
        </div>
        <div role="group" aria-label="Chapter" className="flex items-center justify-between gap-2 rounded-md border bg-background">
          <Button type="button" size="icon" variant="ghost" aria-label="Previous chapter" disabled={page === 0} onClick={() => setPicked(page - 1)}>
            <ChevronLeft aria-hidden="true" />
          </Button>
          <p className="text-center text-sm font-semibold leading-tight" aria-live="polite">
            {PAGES[page].name}
            <span className="block text-xs font-normal">
              Levels {PAGES[page].first + 1} to {PAGES[page].first + PAGES[page].count} | Chapter {page + 1} of {pages.length}
            </span>
          </p>
          <Button type="button" size="icon" variant="ghost" aria-label="Next chapter" disabled={page === pages.length - 1} onClick={() => setPicked(page + 1)}>
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
        <ol className="bb-map min-h-0 flex-1">
          {PAGES[page].regions.map((region) => (
            <li key={region.name} className="flex min-h-0 flex-col">
              <h2 className="truncate text-sm font-bold">{region.name}</h2>
              <p className="bb-fact text-sm text-muted-foreground">{region.fact}</p>
              <div className="relative mt-1 min-h-0 flex-1">
                <span className="bb-river absolute inset-x-6 top-1/2 h-2 -translate-y-1/2 rounded-full bg-[#7cc4ee]" aria-hidden="true" />
                <ol
                  className={`relative grid h-full gap-2 sm:gap-3 ${region.levels.length === 3 ? 'bb-three' : ''}`}
                  style={{ '--levels': region.levels.length } as React.CSSProperties}
                >
                  {region.levels.map(() => {
                    const i = level++;
                    const open = isOpen(i);
                    const current = open && !save.stars[i];
                    return (
                      <li key={i} className="min-h-0">
                        <button
                          type="button"
                          disabled={!open}
                          onClick={() => openLevel(i)}
                          aria-label={`Level ${i + 1}, ${open ? `${save.stars[i]} of 3 stars` : 'locked'}`}
                          className={`flex h-full w-full flex-col items-center justify-center gap-0.5 rounded-lg border-2 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                            current
                              ? 'border-primary bg-primary text-primary-foreground hover:bg-primary/90'
                              : open
                                ? 'bg-background hover:border-primary'
                                : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          <span className="text-base leading-none">{i + 1}</span>
                          {current ? (
                            <span className="text-xs font-semibold leading-tight">Play</span>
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
      </div>
    );
  };

  const notice = () => (
    <>
      {signedIn && failed && save.runs.length > 0 && (
        <div role="status" className="mb-2 rounded-md border bg-secondary p-3 text-sm">
          <p>
            {save.runs.length === 1 ? '1 finished game has' : `${save.runs.length} finished games have`} not reached the
            ranking yet. They are safe on this device and will be sent again.
          </p>
          <Button type="button" size="sm" className="mt-2" onClick={() => setAttempt((n) => n + 1)}>Send now</Button>
        </div>
      )}
      {(unranked.length > 0 || unrankedEndless) && (
        <div className="mb-2 rounded-md border bg-secondary p-3 text-sm">
          <p className="font-semibold">Some scores on this device are not in the ranking</p>
          <p>
            {unranked.length > 0 && `${unranked.length === 1 ? 'Level' : 'Levels'} ${unranked.map((i) => i + 1).join(', ')}`}
            {unranked.length > 0 && unrankedEndless && ' and '}
            {unrankedEndless && `${unranked.length ? 'your' : 'Your'} endless best of ${save.bestEndless}`}
            {'. The ranking has no record of these games that it can check, usually because they were played before it opened. You keep them here. Play again to be ranked.'}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {unranked.length > 0 && (
              <Button type="button" size="sm" onClick={() => openLevel(unranked[0])}>Replay level {unranked[0] + 1}</Button>
            )}
            {unrankedEndless && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => (save.endless?.status === 'playing' && save.endless.moves ? openEndless() : (startEndless(), setView('endless')))}
              >
                {save.endless?.status === 'playing' && save.endless.moves ? 'Continue endless' : 'New endless game'}
              </Button>
            )}
          </div>
        </div>
      )}
    </>
  );

  const result = (g: Game) => {
    const won = g.status === 'won';
    const last = g.level === LEVELS.length - 1;
    const ending = won && PAGES.find((p) => p.first + p.count === g.level! + 1)?.ending;
    const stars = starsFor(g);
    const counts = won || g.level === null;
    const pending = save.runs.some((r) => r.seed === g.seed && r.level === g.level);
    return (
      <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-slate-950/50 p-2">
        <div data-scroll className="max-h-full w-full max-w-sm overflow-y-auto rounded-md border bg-card p-3 text-center shadow-lg">
          <div role="status">
            {won && <Stars count={stars} size={26} />}
            <p className="text-lg font-bold">
              {won ? (ending || `Level ${g.level! + 1} complete`) : 'No room left'}
            </p>
            {won && g.level === SECRET_START - 1 && LEVELS.length > SECRET_START && (
              <p className="my-2 rounded-md border bg-secondary p-2 text-sm font-semibold">
                You found a hidden world! {LEVELS.length - SECRET_START} secret levels are now open.
              </p>
            )}
            <p className="text-sm">
              {won
                ? `${g.placed} pieces used.${stars < 3 ? ` Use ${LEVELS[g.level!].stars[0]} or fewer for three stars.` : ''}`
                : `None of the remaining pieces fit. Score: ${g.score}.`}
            </p>
            {counts && (
              <p className="mt-1 text-sm text-muted-foreground">
                {!player ? 'Saved on this device.' : !g.moves ? 'Started before the ranking opened, so it is not ranked.' : pending ? 'Sending to the ranking' : 'Sent to the ranking.'}
              </p>
            )}
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {won && !last && <Button type="button" size="sm" onClick={() => openLevel(g.level! + 1)}>Next level</Button>}
            <Button type="button" size="sm" variant={won && !last ? 'outline' : 'default'} onClick={restart}>
              {won ? 'Play again' : 'Try again'}
            </Button>
            {counts && state !== 'unavailable' && (
              <Button type="button" size="sm" variant="outline" onClick={() => {
                setBoard(g.level === null ? 'week' : 'levels');
                setView(player ? 'ranking' : 'account');
              }}>
                {player ? 'Ranking' : 'Join the ranking'}
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const info = (g: Game) => (
    <>
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-bold">
          {g.level === null ? 'Endless' : `Level ${g.level + 1}`}
          {g.level !== null && <span className="max-[359px]:hidden">: {regionOf(g.level).name}</span>}
        </h2>
        <div className="flex gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => setView('map')}>Map</Button>
          <Button type="button" size="sm" variant="outline" onClick={restart}>Restart</Button>
        </div>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-1 gap-y-1">
        <Goals game={g} />
        <p className="text-sm text-muted-foreground">
          {g.level === null ? `Score: ${g.score} | Best: ${save.bestEndless}` : `Pieces: ${g.placed}`}
          {player && !g.moves && ' | Not ranked'}
        </p>
      </div>
    </>
  );

  return (
    <GamesLayout title="Basin Blocks" backTo="/games" backLabel="Games" locked account={account}>
      {!game ? (
        <div className="mx-auto flex h-full max-h-[56rem] max-w-2xl flex-col gap-3 rounded-lg border bg-card p-3 text-card-foreground shadow-lg sm:px-6">
          <nav aria-label="Basin Blocks" className="grid shrink-0 grid-cols-3 border-b">
            {TABS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-current={view === key ? 'page' : undefined}
                onClick={() => setView(key)}
                className={`-mb-px truncate border-b-2 px-1 pb-2 pt-1 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                  view === key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-primary'
                }`}
              >
                {key === 'account' && owner ? owner : label}
              </button>
            ))}
          </nav>
          <div className="min-h-0 flex-1">
            {view === 'map' && map()}
            {view === 'ranking' && <Ranking board={board} onBoard={setBoard} version={sent} signedIn={!!player} onRegister={() => setView('account')} notice={notice()} />}
            {view === 'account' && (
              <div data-scroll className="h-full overflow-y-auto overscroll-contain px-1">
                {notice()}
                <AccountPanel
                  state={state}
                  player={player}
                  guestScores={!owner && hasProgress(save)}
                  onDelete={() => clear(owner)}
                  onChange={(next, addGuestScores) => {
                    switchTo(next, addGuestScores);
                    accept(next);
                  }}
                  onRetry={refresh}
                  fromAdal={fromAdal}
                />
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mx-auto h-full max-w-6xl rounded-lg border bg-card p-2 text-card-foreground shadow-lg sm:p-3">
          <PlayField
            key={view + game.level}
            game={game}
            onMove={onMove}
            info={info(game)}
            overlay={game.status !== 'playing' && result(game)}
            help={
              <p className="text-sm text-muted-foreground">
                Drag a piece onto the board, or tap a piece and then a square. Pieces do not rotate.
                {game.board.some((b) => b?.cloud) && ' Storm clouds burst when cleared and clear the squares around them.'}
                {game.board.some((b) => b?.levee) && ' Dark brick levees never clear, but they count toward a full line.'}
                {game.board.some((b) => b?.rock === true && !b.item) && ' Cracked grey rocks take two clears.'}
                {game.board.some((b) => b?.rock === true && b.item) && ' Items in grey rock need one clear to free them and one to collect them.'}
                {game.board.some((b) => b?.rock === 2) && ' Dark boulders take three clears.'}
              </p>
            }
          />
        </div>
      )}
    </GamesLayout>
  );
};

export default BasinBlocks;
