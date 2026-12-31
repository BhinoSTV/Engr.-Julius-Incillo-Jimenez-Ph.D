import { POOL, fits } from './classPool';

export const MIN_CLASS = 5;
export const MAX_CLASS = POOL.length;

export interface Draw {
  /** The numbered board. Number n is board[n - 1]. */
  board: string[];
  /** Whoever starts from board[i] must reach board[targets[i]]. */
  targets: number[];
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Gives every word a target exactly par steps away, using each word once as a target. Null when these words cannot. */
function pair(words: number[], random: () => number): number[] | null {
  const options = words.map((a) => shuffle(words.map((_, j) => j).filter((j) => fits(a, words[j])), random));
  const takenBy: number[] = words.map(() => -1);
  const place = (i: number, tried: Set<number>): boolean => {
    for (const j of options[i]) {
      if (tried.has(j)) continue;
      tried.add(j);
      if (takenBy[j] < 0 || place(takenBy[j], tried)) {
        takenBy[j] = i;
        return true;
      }
    }
    return false;
  };
  if (!words.every((_, i) => place(i, new Set()))) return null;
  const targets: number[] = [];
  takenBy.forEach((i, j) => (targets[i] = j));
  return targets;
}

/** Picks and numbers the words for a class, and pairs them so that no two students share a ladder, even reversed. */
export function drawClass(size: number, random: () => number): Draw {
  if (!Number.isInteger(size) || size < MIN_CLASS || size > MAX_CLASS) throw new RangeError('Class size');
  const all = POOL.map((_, i) => i);
  for (;;) {
    const words = shuffle(all, random).slice(0, size);
    const targets = pair(words, random);
    if (targets?.every((j, i) => targets[j] !== i)) return { board: words.map((i) => POOL[i]), targets };
  }
}
