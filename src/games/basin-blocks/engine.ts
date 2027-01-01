import { LEVELS, type Item } from './levels';

// The server replays ranked games with this same file (worker/games.js), so a game must depend only on its
// seed and moves. Changing the rules, shapes or levels makes unsent and half-played games unrankable.

export const SIZE = 8;
export const COLORS = 6;
const CELLS = SIZE * SIZE;
/** A combo ends after this many pieces in a row that clear nothing. */
const COMBO_PATIENCE = 3;
const MAX_COMBO = 5;

export interface Block {
  color: number;
  item?: Item;
  /** Clears needed before it becomes an ordinary block: true means one, 2 is a boulder. */
  rock?: true | 2;
  /** A levee: fills its square, but never clears. */
  levee?: true;
  /** A storm cloud: when it clears, it also clears the squares around it. */
  cloud?: true;
}
export type Board = (Block | null)[];

export interface Piece {
  /** Index into SHAPES. */
  shape: number;
  color: number;
  /** One square of the piece may carry an item. */
  item?: { square: number; kind: Item };
}

export interface Game {
  /** Index into LEVELS, or null for endless play. */
  level: number | null;
  board: Board;
  tray: (Piece | null)[];
  score: number;
  combo: number;
  /** Pieces placed since the last clear. */
  idle: number;
  got: Record<Item, number>;
  placed: number;
  status: 'playing' | 'won' | 'lost';
  /** Where the random sequence that deals the pieces starts, and where it is now. */
  seed: number;
  random: number;
  /** Every placement so far, as slot * 64 + square. Null for games saved before rankings existed. */
  moves: number[] | null;
}

export interface Shape {
  squares: [number, number][];
  rows: number;
  cols: number;
}

// Each drawing lists its rows; the number is how often it is dealt.
const DRAWINGS: [string, number][] = [
  ['#', 2], ['##', 3], ['#/#', 3], ['###', 4], ['#/#/#', 4], ['####', 3], ['#/#/#/#', 3], ['#####', 2], ['#/#/#/#/#', 2],
  ['##/##', 5], ['###/###', 3], ['##/##/##', 3], ['###/###/###', 2],
  ['##/#.', 2], ['##/.#', 2], ['#./##', 2], ['.#/##', 2],
  ['#./#./##', 2], ['.#/.#/##', 2], ['##/#./#.', 2], ['##/.#/.#', 2], ['###/#..', 2], ['###/..#', 2], ['#../###', 2], ['..#/###', 2],
  ['###/.#.', 2], ['.#./###', 2], ['#./##/#.', 2], ['.#/##/.#', 2],
  ['##./.##', 1], ['.##/##.', 1], ['#./##/.#', 1], ['.#/##/#.', 1],
  ['###/#../#..', 1], ['###/..#/..#', 1], ['#../#../###', 1], ['..#/..#/###', 1],
];

export const SHAPES: Shape[] = DRAWINGS.map(([drawing]) => {
  const lines = drawing.split('/');
  const squares = lines.flatMap((line, r) =>
    Array.from(line).flatMap((ch, c): [number, number][] => (ch === '#' ? [[r, c]] : [])),
  );
  return { squares, rows: lines.length, cols: lines[0].length };
});
const BAG = DRAWINGS.flatMap(([, weight], i) => Array<number>(weight).fill(i));


export function fits(board: Board, shape: number, row: number, col: number): boolean {
  const s = SHAPES[shape];
  if (row < 0 || col < 0 || row + s.rows > SIZE || col + s.cols > SIZE) return false;
  return s.squares.every(([r, c]) => !board[(row + r) * SIZE + col + c]);
}

export function fitsAnywhere(board: Board, shape: number): boolean {
  for (let i = 0; i < CELLS; i++) if (fits(board, shape, Math.floor(i / SIZE), i % SIZE)) return true;
  return false;
}

/** The squares that clear: every full row and column, and those around any storm cloud in them. Also the number of lines. */
function fullLines(board: Board): { lines: number; cells: Set<number> } {
  const cells = new Set<number>();
  let lines = 0;
  for (let a = 0; a < SIZE; a++) {
    const row = Array.from({ length: SIZE }, (_, b) => a * SIZE + b);
    const col = Array.from({ length: SIZE }, (_, b) => b * SIZE + a);
    for (const line of [row, col]) {
      if (line.every((i) => board[i])) {
        lines++;
        line.forEach((i) => cells.add(i));
      }
    }
  }
  // A set also visits what is added on the way, so one cloud can set off the next.
  for (const i of cells) {
    if (!board[i]?.cloud) continue;
    const row = Math.floor(i / SIZE);
    const col = i % SIZE;
    for (let r = Math.max(0, row - 1); r <= Math.min(SIZE - 1, row + 1); r++) {
      for (let c = Math.max(0, col - 1); c <= Math.min(SIZE - 1, col + 1); c++) {
        if (board[r * SIZE + c]) cells.add(r * SIZE + c);
      }
    }
  }
  return { lines, cells };
}

function put(board: Board, piece: Piece, row: number, col: number): Board {
  const next = board.slice();
  SHAPES[piece.shape].squares.forEach(([r, c], i) => {
    const block: Block = { color: piece.color };
    if (piece.item?.square === i) block.item = piece.item.kind;
    next[(row + r) * SIZE + col + c] = block;
  });
  return next;
}

function sweep(board: Board, cells: Set<number>): Board {
  return board.map((b, i) => {
    if (!cells.has(i) || b?.levee) return b;
    if (!b?.rock) return null;
    // A boulder cracks into a rock, and a rock into an ordinary block. A buried item stays until that clears.
    const { rock, ...block } = b;
    return rock === 2 ? { ...block, rock: true } : block;
  });
}

/** Squares that would clear if the piece landed here. */
export const wouldClear = (board: Board, piece: Piece, row: number, col: number) =>
  fullLines(put(board, piece, row, col)).cells;

/** Whether all the pieces can be placed in some order, within a search limit. */
function placeable(board: Board, pieces: Piece[], budget: { left: number }): boolean {
  if (!pieces.length) return true;
  for (let p = 0; p < pieces.length; p++) {
    const rest = pieces.filter((_, i) => i !== p);
    for (let i = 0; i < CELLS; i++) {
      const row = Math.floor(i / SIZE);
      const col = i % SIZE;
      if (!fits(board, pieces[p].shape, row, col)) continue;
      if (budget.left-- <= 0) return false;
      const next = put(board, pieces[p], row, col);
      if (placeable(sweep(next, fullLines(next).cells), rest, budget)) return true;
    }
  }
  return false;
}

/** Items a level still needs beyond those already on the board. */
function missingItems(game: Game): Item[] {
  if (game.level === null) return [];
  const { goal } = LEVELS[game.level];
  return (['water', 'seed', 'sun'] as Item[]).filter((kind) => {
    const waiting = game.board.filter((b) => b?.item === kind).length;
    return (goal[kind] ?? 0) > game.got[kind] + waiting;
  });
}

/** Deals three pieces and returns them with the next random state (mulberry32). */
function deal(game: Game): { tray: Piece[]; random: number } {
  let random = game.random;
  const pick = (n: number) => {
    random = (random + 0x6d2b79f5) | 0;
    let t = Math.imul(random ^ (random >>> 15), 1 | random);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % n;
  };
  const missing = missingItems(game);
  let pieces: Piece[] = [];
  // Every deal can be placed in full if played well, unless the board is too tight to find one.
  for (let attempt = 0; attempt < 12; attempt++) {
    pieces = Array.from({ length: 3 }, () => {
      const shape = BAG[pick(BAG.length)];
      const piece: Piece = { shape, color: pick(COLORS) };
      if (missing.length && pick(100) < 65) {
        piece.item = { square: pick(SHAPES[shape].squares.length), kind: missing[pick(missing.length)] };
      }
      return piece;
    });
    if (placeable(game.board, pieces, { left: 200 })) break;
  }
  return { tray: pieces, random };
}

const ITEM_CODES: Record<string, Item> = { w: 'water', s: 'seed', u: 'sun' };

export const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];

export function newGame(level: number | null, seed = newSeed()): Game {
  const map = level === null ? '.'.repeat(CELLS) : LEVELS[level].map.join('');
  const board: Board = Array.from(map, (ch, i) => {
    if (ch === '.') return null;
    const color = (Math.floor(i / SIZE) + (level ?? 0)) % COLORS;
    if (ch === 'L') return { color, levee: true };
    if (ch === 'C') return { color, cloud: true };
    if (ch === 'R') return { color, rock: true };
    if (ch === 'B') return { color, rock: 2 };
    if (ITEM_CODES[ch.toLowerCase()] && ch !== ch.toLowerCase()) return { color, item: ITEM_CODES[ch.toLowerCase()], rock: true };
    return ITEM_CODES[ch] ? { color, item: ITEM_CODES[ch] } : { color };
  });
  const game: Game = {
    level, board, tray: [], score: 0, combo: 0, idle: 0,
    got: { water: 0, seed: 0, sun: 0 }, placed: 0, status: 'playing',
    seed, random: seed | 0, moves: [],
  };
  return { ...game, ...deal(game) };
}

const goalMet = (game: Game) => {
  if (game.level === null) return false;
  const { goal } = LEVELS[game.level];
  return (
    game.score >= (goal.score ?? 0) &&
    (['water', 'seed', 'sun'] as Item[]).every((kind) => game.got[kind] >= (goal[kind] ?? 0))
  );
};

export interface Move {
  game: Game;
  lines: number;
  points: number;
  /** Cleared squares with the block each one held. */
  cleared: [number, Block][];
}

/** Places a tray piece, or returns null when it does not fit there. */
export function play(game: Game, slot: number, row: number, col: number): Move | null {
  const piece = game.tray[slot];
  if (game.status !== 'playing' || !piece || !fits(game.board, piece.shape, row, col)) return null;

  const filled = put(game.board, piece, row, col);
  const { lines, cells } = fullLines(filled);
  const cleared = [...cells].map((i): [number, Block] => [i, filled[i]!]);
  const got = { ...game.got };
  cleared.forEach(([, b]) => {
    if (b.item && !b.rock) got[b.item]++;
  });

  const idle = lines ? 0 : game.idle + 1;
  const combo = lines ? Math.min(game.combo + 1, MAX_COMBO) : idle >= COMBO_PATIENCE ? 0 : game.combo;
  const points = SHAPES[piece.shape].squares.length + 10 * lines * lines * combo;

  const next: Game = {
    ...game,
    board: sweep(filled, cells),
    tray: game.tray.map((p, i) => (i === slot ? null : p)),
    score: game.score + points,
    combo,
    idle,
    got,
    placed: game.placed + 1,
    moves: game.moves && [...game.moves, slot * CELLS + row * SIZE + col],
  };
  if (goalMet(next)) next.status = 'won';
  else {
    if (next.tray.every((p) => !p)) Object.assign(next, deal(next));
    if (!next.tray.some((p) => p && fitsAnywhere(next.board, p.shape))) next.status = 'lost';
  }
  return { game: next, lines, points, cleared };
}

export function starsFor(game: Game): number {
  if (game.level === null || game.status !== 'won') return 0;
  const [three, two] = LEVELS[game.level].stars;
  return game.placed <= three ? 3 : game.placed <= two ? 2 : 1;
}
