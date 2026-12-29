import { addDays, isWord, today, type Game, type Mode } from './engine';

// Progress and results stay in the visitor's own browser. Nothing is sent to a server.
const GAMES_KEY = 'word-ladder-games';
const RESULTS_KEY = 'word-ladder-results';
const MAX_RESULTS = 1000;

export type Games = Record<Mode, Game | null>;

export interface Result {
  mode: Mode;
  day: string;
  from: string;
  to: string;
  par: number;
  steps: number;
  hints: number;
  solved: boolean;
}

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be full or blocked; the game still works for this visit.
  }
}

function validGame(g: Game | null | undefined): g is Game {
  return (
    !!g &&
    typeof g.from === 'string' &&
    typeof g.to === 'string' &&
    g.from.length === g.to.length &&
    typeof g.par === 'number' &&
    typeof g.hints === 'number' &&
    Array.isArray(g.best) &&
    Array.isArray(g.path) &&
    g.path.length > 0 &&
    [...g.path, ...g.best, g.to].every((w) => typeof w === 'string' && isWord(w))
  );
}

export function loadGames(): Games {
  const saved = read(GAMES_KEY) as Partial<Games> | null;
  const pick = (mode: Mode) => (validGame(saved?.[mode]) ? saved![mode]! : null);
  return { daily: pick('daily'), practice: pick('practice'), custom: pick('custom') };
}

export const saveGames = (games: Games) => write(GAMES_KEY, games);

export function loadResults(): Result[] {
  const saved = read(RESULTS_KEY);
  if (!Array.isArray(saved)) return [];
  return saved.filter(
    (r) => r && typeof r.from === 'string' && typeof r.to === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.day),
  );
}

/** Adds a result (newest first). A daily puzzle counts once per day. */
export function addResult(result: Result): Result[] {
  const all = loadResults();
  if (result.mode === 'daily' && all.some((r) => r.mode === 'daily' && r.day === result.day)) return all;
  const next = [result, ...all].slice(0, MAX_RESULTS);
  write(RESULTS_KEY, next);
  return next;
}

export function streak(results: Result[]): { current: number; best: number } {
  const days = new Set(results.filter((r) => r.mode === 'daily' && r.solved).map((r) => r.day));
  let day = today();
  if (!days.has(day)) day = addDays(day, -1);
  let current = 0;
  for (; days.has(day); day = addDays(day, -1)) current++;
  let best = 0;
  let run = 0;
  let previous = '';
  for (const d of [...days].sort()) {
    run = previous && addDays(previous, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    previous = d;
  }
  return { current, best };
}
