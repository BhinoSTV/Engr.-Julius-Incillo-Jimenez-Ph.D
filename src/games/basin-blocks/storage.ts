import { COLORS, SHAPES, SIZE, type Game } from './engine';
import { LEVELS } from './levels';

// Progress stays in the visitor's own browser. Nothing is sent to a server.
const KEY = 'basin-blocks';

export interface Save {
  /** Best stars per level, in order. A level opens once the one before it has a star. */
  stars: number[];
  bestEndless: number;
  adventure: Game | null;
  endless: Game | null;
}

const count = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0;
const ITEMS = ['water', 'seed', 'sun'];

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

export function load(): Save {
  let saved: Partial<Save> | null = null;
  try {
    saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
  } catch {
    // Unreadable or blocked storage: start fresh.
  }
  return {
    stars: LEVELS.map((_, i) => {
      const n = Array.isArray(saved?.stars) ? saved!.stars[i] : 0;
      return count(n) ? Math.min(n, 3) : 0;
    }),
    bestEndless: count(saved?.bestEndless) ? saved!.bestEndless! : 0,
    adventure: validGame(saved?.adventure, false) ? saved!.adventure! : null,
    endless: validGame(saved?.endless, true) ? saved!.endless! : null,
  };
}

export function store(save: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Storage can be full or blocked; the game still works for this visit.
  }
}
