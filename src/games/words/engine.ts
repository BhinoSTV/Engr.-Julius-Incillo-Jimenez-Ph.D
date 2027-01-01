import { BANK, alike, type Entry, type Topic } from './bank';

// The rules of Meaning Match, Word Trail and Missing Word. The server replays the moves of a daily round with these
// same rules, so a round is fully decided by its seed and its moves.

export type WordGame = 'match' | 'trail' | 'missing';
export const WORD_GAMES: WordGame[] = ['match', 'trail', 'missing'];

/** Match and trail: a number per turn or tap. Missing Word: each word tried, or HINT. */
export type Move = number | string;
export const HINT = '?';
export const MAX_MOVES = 500;

/** Every day has its own words. The three games share them, so a word met in one is practiced in the others. */
const DAY_WORDS = 15;
const DAILY_SIZE: Record<WordGame, number> = { match: 9, trail: 12, missing: 5 };
/** Match turns are stored as word * STRIDE + meaning. */
export const STRIDE = 32;
export const TRAIL_START = 3;
export const TRAIL_CHANCES = 3;

export interface Round {
  game: WordGame;
  seed: string;
  /** Match: the word cards. Trail: the trail. Missing Word: the words to spell. */
  words: Entry[];
  /** Match: which word each meaning card belongs to. */
  meanings: number[];
  /** Trail: words that are in the grid but never on the trail. */
  extra: Entry[];
}

/** Deterministic random numbers (mulberry32 over a hash of the seed), so everyone gets the same daily round. */
function seeded(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: T[], seed: string): T[] {
  const random = seeded(seed);
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** The first `count` words that cannot be mistaken for each other. */
function clear(words: Entry[], count: number): Entry[] {
  const chosen: Entry[] = [];
  for (const entry of words) {
    if (chosen.length < count && !chosen.some((c) => alike(c.word, entry.word))) chosen.push(entry);
  }
  return chosen;
}

function build(game: WordGame, seed: string, words: Entry[], size: number): Round {
  const list = game === 'match' ? clear(words, size) : words.slice(0, size);
  return {
    game, seed, words: list,
    meanings: shuffle(list.map((_, i) => i), `${seed}-meanings`),
    extra: game === 'trail' ? words.slice(size, size + 3) : [],
  };
}

/** Goes through the whole bank before a word comes back, so each word returns about every ten days. */
export function dailyRound(game: WordGame, day: string): Round {
  const number = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86400000);
  const days = Math.floor(BANK.length / DAY_WORDS);
  const start = (number % days) * DAY_WORDS;
  const words = shuffle(BANK, `words-${Math.floor(number / days)}`).slice(start, start + DAY_WORDS);
  const seed = `${game}-${day}`;
  // The words to spell come from the ones in the day's match.
  const source = game === 'trail' ? words : clear(words, DAILY_SIZE.match);
  return build(game, seed, shuffle(source, seed), DAILY_SIZE[game]);
}

export function practiceRound(game: WordGame, size: number, topic: Topic | 'all', seed = String(Math.random())): Round {
  return build(game, seed, shuffle(BANK.filter((e) => topic === 'all' || e.topic === topic), seed), size);
}

export interface Progress {
  done: boolean;
  /** 0 to 3, once done. */
  stars: number;
  /** Match: turns taken. Trail: longest trail walked. Missing Word: hints and wrong tries. */
  score: number;
  /** Match: the words matched. Missing Word: the words spelled. */
  found: number[];
  /** Trail: how long the trail is now, and how many of its words were tapped. */
  length: number;
  at: number;
  /** Trail: wrong taps. */
  misses: number;
  /** Trail: whether the last tap was wrong. */
  slipped: boolean;
  /** Missing Word: how many first letters of the current word were given. */
  given: number;
}

/** Match: most turns for three and for two stars. With a perfect memory a match takes about 1.7 turns for each pair. */
export const matchLimits = (pairs: number) => [pairs * 2, pairs * 3];
/** Trail: words needed for three, two and one star. */
export const trailGoals = (size: number) => [size, Math.ceil(size * 0.75), Math.ceil(size * 0.5)];

/** Plays the moves from the start. Null when they do not follow the rules. */
export function play(round: Round, moves: Move[]): Progress | null {
  const p: Progress = { done: false, stars: 0, score: 0, found: [], length: TRAIL_START, at: 0, misses: 0, slipped: false, given: 0 };
  const size = round.words.length;
  for (const move of moves) {
    if (p.done) return null;
    if (round.game === 'missing') {
      const { word } = round.words[p.found.length];
      if (move === HINT) p.given++;
      else if (typeof move !== 'string' || !sameLetters(move, word) || !move.startsWith(word.slice(0, p.given))) return null;
      if (move !== word) p.score++;
      if (move === word || p.given === word.length) {
        p.found.push(p.found.length);
        p.given = 0;
      }
      p.done = p.found.length === size;
      if (p.done) p.stars = p.score === 0 ? 3 : p.score <= 2 ? 2 : 1;
      continue;
    }
    if (typeof move !== 'number' || !Number.isInteger(move) || move < 0) return null;
    if (round.game === 'match') {
      const word = Math.floor(move / STRIDE);
      const owner = round.meanings[move % STRIDE];
      if (word >= size || owner === undefined || p.found.includes(word) || p.found.includes(owner)) return null;
      p.score++;
      if (owner === word) p.found.push(word);
      p.done = p.found.length === size;
      const [three, two] = matchLimits(size);
      if (p.done) p.stars = p.score <= three ? 3 : p.score <= two ? 2 : 1;
    } else {
      if (move >= size + round.extra.length) return null;
      p.slipped = move !== p.at;
      if (p.slipped) {
        p.misses++;
        p.at = 0;
      } else if (++p.at === p.length) {
        p.score = p.length;
        p.length = Math.min(size, p.length + 1);
        p.at = 0;
      }
      p.done = p.score === size || p.misses === TRAIL_CHANCES;
      if (p.done) p.stars = trailGoals(size).filter((goal) => p.score >= goal).length;
    }
  }
  return p;
}

const sorted = (word: string) => Array.from(word).sort().join('');
const sameLetters = (a: string, b: string) => a.length === b.length && sorted(a) === sorted(b);

/** The letters of a word in a mixed order that never gives the word away. */
export function letters(round: Round, index: number): string[] {
  const { word } = round.words[index];
  for (let n = 0; ; n++) {
    const mixed = shuffle(Array.from(word), `${round.seed}-letters-${index}-${n}`);
    if (mixed.join('') !== word) return mixed;
  }
}
