import type { Player } from '../account';
import { COLORS, SHAPES, SIZE, starsFor, type Game } from './engine';
import { LEVELS } from './levels';

// Progress is kept in this browser: one save for guests and one for each player who signs in here.
// Signed-in players' finished games are also sent to the ranking.
const KEY = 'basin-blocks';
const OWNER_KEY = 'games-player';

/** A game waiting to be sent to the ranking. */
export interface Run {
  level: number | null;
  seed: number;
  moves: number[];
  /** Endless: the score. Levels: pieces used. */
  value: number;
}

export interface Save {
  /** Best stars per level, in order. A level opens once the one before it has a star. */
  stars: number[];
  bestEndless: number;
  adventure: Game | null;
  endless: Game | null;
  /** At most one per level and one for endless: the best not yet sent. */
  runs: Run[];
}

const count = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0;
const ITEMS = ['water', 'seed', 'sun'];
const keyFor = (owner: string | null) => (owner ? `${KEY}:${owner.toLowerCase()}` : KEY);

function validGame(g: Game | null | undefined, endless: boolean): g is Game {
  try {
    return (
      !!g &&
      (endless ? g.level === null : count(g.level) && g.level < LEVELS.length) &&
      g.board.length === SIZE * SIZE &&
      g.board.every((b) => b === null || (count(b.color) && b.color < COLORS && (!b.item || ITEMS.includes(b.item)))) &&
      g.tray.length === 3 &&
      g.tray.every(
        (p) => p === null || (!!SHAPES[p.shape] && count(p.color) && p.color < COLORS && (!p.item || ITEMS.includes(p.item.kind))),
      ) &&
      [g.score, g.combo, g.idle, g.placed, ...ITEMS.map((k) => g.got[k as keyof Game['got']])].every(count) &&
      ['playing', 'won', 'lost'].includes(g.status)
    );
  } catch {
    return false;
  }
}

/** Games saved before rankings existed can be finished, but not ranked. */
function restoreGame(g: Game): Game {
  const ranked = count(g.seed) && Number.isInteger(g.random) && Array.isArray(g.moves) && g.moves.every(count);
  return ranked ? g : { ...g, seed: 0, random: Date.now() | 0, moves: null };
}

const validRun = (r: Run) =>
  !!r && (r.level === null || (count(r.level) && r.level < LEVELS.length)) &&
  count(r.seed) && count(r.value) && Array.isArray(r.moves) && r.moves.length > 0 && r.moves.every(count);

export function load(owner: string | null): Save {
  let saved: Partial<Save> | null = null;
  try {
    saved = JSON.parse(localStorage.getItem(keyFor(owner)) ?? 'null');
  } catch {
    // Unreadable or blocked storage: start fresh.
  }
  return {
    stars: LEVELS.map((_, i) => {
      const n = Array.isArray(saved?.stars) ? saved!.stars[i] : 0;
      return count(n) ? Math.min(n, 3) : 0;
    }),
    bestEndless: count(saved?.bestEndless) ? saved!.bestEndless! : 0,
    adventure: validGame(saved?.adventure, false) ? restoreGame(saved!.adventure!) : null,
    endless: validGame(saved?.endless, true) ? restoreGame(saved!.endless!) : null,
    runs: Array.isArray(saved?.runs) ? saved!.runs.filter(validRun) : [],
  };
}

export function store(owner: string | null, save: Save) {
  try {
    localStorage.setItem(keyFor(owner), JSON.stringify(save));
  } catch {
    // Storage can be full or blocked; the game still works for this visit.
  }
}

/** Forgets a save, for example guest progress that was moved into an account. */
export function clear(owner: string | null) {
  try {
    localStorage.removeItem(keyFor(owner));
  } catch {
    // Nothing to clear when storage is blocked.
  }
}

/** Who was signed in here last, so their progress shows even before the server answers. */
export function lastOwner(): string | null {
  try {
    return localStorage.getItem(OWNER_KEY);
  } catch {
    return null;
  }
}

export function rememberOwner(owner: string | null) {
  try {
    if (owner) localStorage.setItem(OWNER_KEY, owner);
    else localStorage.removeItem(OWNER_KEY);
  } catch {
    // Without storage the server's answer decides.
  }
}

function addRun(runs: Run[], run: Run): Run[] {
  const waiting = runs.find((r) => r.level === run.level);
  // Endless wants the highest score; levels want the fewest pieces.
  const better = !waiting || (run.level === null ? run.value >= waiting.value : run.value < waiting.value);
  return better ? [...runs.filter((r) => r.level !== run.level), run] : runs;
}

/** The save after a move: the game itself, new bests, and the run to send when it counts. */
export function withMove(save: Save, game: Game): Save {
  const run = (value: number) => (game.moves ? addRun(save.runs, { level: game.level, seed: game.seed, moves: game.moves, value }) : save.runs);
  if (game.level === null) {
    return { ...save, endless: game, bestEndless: Math.max(save.bestEndless, game.score), runs: run(game.score) };
  }
  const stars = save.stars.map((n, i) => (i === game.level ? Math.max(n, starsFor(game)) : n));
  return { ...save, adventure: game, stars, runs: game.status === 'won' ? run(game.placed) : save.runs };
}

/** Adds the server's record of a player, who may have played on another device. */
export const withPlayer = (save: Save, player: Player): Save => ({
  ...save,
  stars: save.stars.map((n, i) => Math.max(n, player.stars[i] ?? 0)),
  bestEndless: Math.max(save.bestEndless, player.bestEndless),
});

/** Moves guest progress into a player's save. */
export const withGuest = (save: Save, guest: Save): Save => ({
  stars: save.stars.map((n, i) => Math.max(n, guest.stars[i])),
  bestEndless: Math.max(save.bestEndless, guest.bestEndless),
  adventure: save.adventure ?? guest.adventure,
  endless: save.endless ?? guest.endless,
  runs: guest.runs.reduce(addRun, save.runs),
});

export const hasProgress = (save: Save) => save.bestEndless > 0 || save.stars.some((n) => n > 0);
