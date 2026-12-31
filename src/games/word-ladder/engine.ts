import { ACCEPTED, ENDPOINTS } from './words';

export type Mode = 'daily' | 'practice' | 'custom';
export type Level = 'easy' | 'medium' | 'hard';
export type WordLength = 3 | 4 | 5;

export interface Game {
  from: string;
  to: string;
  /** Fewest steps possible. */
  par: number;
  /** One shortest ladder, including both ends. */
  best: string[];
  /** Words played so far, starting with `from`. */
  path: string[];
  hints: number;
  done: boolean;
  gaveUp: boolean;
  /** Daily puzzles only: the date the puzzle belongs to (YYYY-MM-DD). */
  day?: string;
}

/** Allowed par range for each word length and level. */
export const PAR_RANGE: Record<WordLength, Record<Level, [number, number]>> = {
  3: { easy: [3, 3], medium: [4, 5], hard: [6, 8] },
  4: { easy: [3, 4], medium: [5, 6], hard: [7, 9] },
  5: { easy: [3, 5], medium: [6, 8], hard: [9, 12] },
};

interface Lexicon {
  /** word -> true when it is a common word */
  words: Map<string, boolean>;
  /** wildcard pattern ("c_t") -> words that match it */
  patterns: Map<string, string[]>;
}

const lexicons = new Map<number, Lexicon>();

const patternsOf = (word: string) =>
  Array.from(word, (_, i) => `${word.slice(0, i)}_${word.slice(i + 1)}`);

function lexicon(length: number): Lexicon {
  const cached = lexicons.get(length);
  if (cached) return cached;
  const words = new Map<string, boolean>();
  const patterns = new Map<string, string[]>();
  (ACCEPTED[length] ?? '').split('|').forEach((group, i) => {
    group.split(' ').filter(Boolean).forEach((word) => words.set(word, i === 0));
  });
  for (const word of words.keys()) {
    for (const p of patternsOf(word)) {
      const list = patterns.get(p);
      if (list) list.push(word);
      else patterns.set(p, [word]);
    }
  }
  const built = { words, patterns };
  lexicons.set(length, built);
  return built;
}

export const isWord = (word: string) => lexicon(word.length).words.has(word);

function neighbours(word: string, commonOnly: boolean): string[] {
  const { words, patterns } = lexicon(word.length);
  return patternsOf(word).flatMap((p) =>
    (patterns.get(p) ?? []).filter((w) => w !== word && (!commonOnly || words.get(w))),
  );
}

function bfs(from: string, to: string, commonOnly: boolean): string[] | null {
  if (from === to) return [from];
  const previous = new Map<string, string>([[from, '']]);
  const queue = [from];
  for (let head = 0; head < queue.length; head++) {
    for (const next of neighbours(queue[head], commonOnly)) {
      if (previous.has(next)) continue;
      previous.set(next, queue[head]);
      if (next === to) {
        const path = [to];
        while (path[0] !== from) path.unshift(previous.get(path[0])!);
        return path;
      }
      queue.push(next);
    }
  }
  return null;
}

/** Shortest ladder, preferring one made only of common words. */
export function shortestPath(from: string, to: string): string[] | null {
  const { words } = lexicon(from.length);
  return (words.get(from) && words.get(to) && bfs(from, to, true)) || bfs(from, to, false);
}

function distancesFrom(word: string): Map<string, number> {
  const distance = new Map([[word, 0]]);
  const queue = [word];
  for (let head = 0; head < queue.length; head++) {
    for (const next of neighbours(queue[head], true)) {
      if (distance.has(next)) continue;
      distance.set(next, distance.get(queue[head])! + 1);
      queue.push(next);
    }
  }
  return distance;
}

/** Deterministic random numbers, so everyone gets the same daily puzzle. */
function seededRandom(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

export function newGame(from: string, to: string): Game | null {
  const best = shortestPath(from, to);
  if (!best) return null;
  return { from, to, par: best.length - 1, best, path: [from], hints: 0, done: false, gaveUp: false };
}

export function generateGame(length: WordLength, level: Level, random: () => number = Math.random): Game | null {
  const ends = ENDPOINTS[length].split(' ');
  const [low, high] = PAR_RANGE[length][level];
  for (let attempt = 0; attempt < 80; attempt++) {
    const from = ends[Math.floor(random() * ends.length)];
    const distance = distancesFrom(from);
    const targets = ends.filter((w) => {
      const d = distance.get(w);
      return d !== undefined && d >= low && d <= high;
    });
    if (targets.length) return newGame(from, targets[Math.floor(random() * targets.length)]);
  }
  return null;
}

/** The puzzle day changes at midnight in Manila for every player. */
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' });

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** The seed matches LIFEOS, so both show the same daily puzzle. */
export function dailyGame(day: string): Game | null {
  const game = generateGame(4, 'medium', seededRandom(`lifeos-ladder-${day}`));
  return game && { ...game, day };
}

/** Stars for a solved ladder: 3 at par without hints, 2 with at most two extra steps or hints in all, otherwise 1. */
export function starsForLadder(steps: number, par: number, hints: number): number {
  const extra = Math.max(0, steps - par) + hints;
  return extra === 0 ? 3 : extra <= 2 ? 2 : 1;
}

export const lastWord = (game: Pick<Game, 'path'>) => game.path[game.path.length - 1];

/** Returns the reason a guess is not allowed, or null when it is valid. */
export function checkGuess(game: Pick<Game, 'path'>, guess: string): string | null {
  const last = lastWord(game);
  const U = (s: string) => s.toUpperCase();
  if (!guess) return 'Type a word first.';
  if (!/^[a-z]+$/.test(guess)) return 'Use letters only.';
  if (guess.length !== last.length) return `Type a ${last.length}-letter word.`;
  const changed = Array.from(guess).filter((c, i) => c !== last[i]).length;
  if (changed === 0) return `That is the same word. Change one letter of ${U(last)}.`;
  if (changed > 1) return `Change only one letter of ${U(last)}. ${U(guess)} changes ${changed} letters.`;
  if (!isWord(guess)) return `${U(guess)} is not in the word list. Try another word.`;
  if (game.path.includes(guess)) return `You already used ${U(guess)}. Try a different word.`;
  return null;
}
