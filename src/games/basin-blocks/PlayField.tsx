import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Ban, CloudLightning, Droplet, Sprout, Sun, type LucideIcon } from 'lucide-react';
import { SHAPES, SIZE, fits, fitsAnywhere, play, wouldClear, type Block, type Game, type Move, type Piece } from './engine';
import type { Item } from './levels';
import './layout.css';

export const ITEM_ICONS: Record<Item, LucideIcon> = { water: Droplet, seed: Sprout, sun: Sun };
export const ITEM_NAMES: Record<Item, string> = { water: 'Water', seed: 'Seedlings', sun: 'Sun' };

// Fixed values: the site theme remaps several Tailwind colours to navy, which would vanish on the board.
const COLOR_CLASSES = ['bg-[#14b8a6]', 'bg-[#f0a92e]', 'bg-[#f0506e]', 'bg-[#65a30d]', 'bg-[#38a8ea]', 'bg-[#9b6cf5]'];
const BEVEL = 'shadow-[inset_0_2px_0_rgba(255,255,255,0.35),inset_0_-3px_0_rgba(0,0,0,0.22)]';
const GAP = 2;
/** How far a finger-dragged piece floats above the finger, so it stays visible. */
const TOUCH_LIFT = 56;
/** The float shrinks as the finger nears the bottom of the screen, so the lowest rows stay reachable. */
const liftAt = (y: number) => Math.min(TOUCH_LIFT, Math.max(0, (window.innerHeight - y - 16) * 0.8));

const Square = ({ block, className = '' }: { block: Block; className?: string }) => {
  const Icon = block.item && ITEM_ICONS[block.item];
  return (
    <span
      className={`flex h-full w-full items-center justify-center rounded-[18%] ${BEVEL} ${
        block.cloud ? 'bg-[#e6f0fb] text-[#1d4f91]' : block.levee ? 'border-2 border-[#c9a45c] bg-[#0b1624]' : block.rock === 2 ? 'bg-stone-700' : block.rock ? 'bg-stone-500' : COLOR_CLASSES[block.color]
      } ${className}`}
    >
      {block.cloud && <CloudLightning className="h-3/4 w-3/4" strokeWidth={2.25} />}
      {block.levee && (
        <svg viewBox="0 0 20 20" className="h-full w-full" fill="none" stroke="#c9a45c" strokeWidth="1.5">
          <path d="M1 7h18M1 13h18M10 1v6M5 7v6M15 7v6M10 13v6" />
        </svg>
      )}
      {block.rock && !Icon && (
        <svg viewBox="0 0 20 20" className="h-4/5 w-4/5" fill="none" stroke={block.rock === 2 ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.45)'} strokeWidth="1.5">
          <path d={block.rock === 2 ? 'M3 15l4-9 6-2 4 6-2 6z M7 6l3 5 5 5M10 11l7-1' : 'M4 3l4 5-2 4 5 5M8 8l6-2 3 3'} />
        </svg>
      )}
      {Icon && (
        <span
          className={`flex h-[72%] w-[72%] items-center justify-center rounded-full ${
            block.rock ? 'border-2 border-dashed border-white/80 text-white' : 'bg-white text-slate-900'
          }`}
        >
          <Icon className="h-3/4 w-3/4" strokeWidth={2.5} />
        </span>
      )}
    </span>
  );
};

const PieceView = ({ piece, cell }: { piece: Piece; cell: string }) => {
  const s = SHAPES[piece.shape];
  return (
    <span
      className="grid"
      style={{ gap: GAP, gridTemplateColumns: `repeat(${s.cols}, ${cell})`, gridTemplateRows: `repeat(${s.rows}, ${cell})` }}
    >
      {s.squares.map(([r, c], i) => (
        <span key={i} style={{ gridRow: r + 1, gridColumn: c + 1 }}>
          <Square block={{ color: piece.color, item: piece.item?.square === i ? piece.item.kind : undefined }} />
        </span>
      ))}
    </span>
  );
};

function describe(piece: Piece) {
  const s = SHAPES[piece.shape];
  const item = piece.item ? `, carries ${ITEM_NAMES[piece.item.kind].toLowerCase()}` : '';
  return `${s.squares.length} squares, ${s.cols} wide by ${s.rows} tall${item}`;
}

/** The valid spot nearest to a fractional position, if one is close enough. */
function nearest(game: Game, piece: Piece, row: number, col: number): [number, number] | null {
  let best: [number, number] | null = null;
  let bestDistance = 0.9;
  for (let r = Math.floor(row); r <= Math.floor(row) + 1; r++) {
    for (let c = Math.floor(col); c <= Math.floor(col) + 1; c++) {
      const distance = Math.hypot(r - row, c - col);
      if (distance < bestDistance && fits(game.board, piece.shape, r, c)) {
        best = [r, c];
        bestDistance = distance;
      }
    }
  }
  return best;
}

interface Drag {
  slot: number;
  startX: number;
  startY: number;
  moved: boolean;
  touch: boolean;
  cell: number;
}

interface Props {
  game: Game;
  onMove: (move: Move) => void;
  /** Shown above the board, or beside it on wide screens. */
  info: React.ReactNode;
  help: React.ReactNode;
  /** Covers the board, for the result of a finished game. */
  overlay?: React.ReactNode;
}

const PlayField = ({ game, onMove, info, help, overlay }: Props) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const suppressClick = useRef(false);
  const floating = useRef<HTMLDivElement>(null);
  const finger = useRef({ x: 0, y: 0 });
  const lastPointer = useRef({ x: -1, y: -1 });
  const [drag, setDrag] = useState<Drag | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [aim, setAim] = useState<[number, number] | null>(null);
  const [burst, setBurst] = useState<{ id: number; move: Move } | null>(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!burst) return;
    const timer = setTimeout(() => setBurst(null), 900);
    return () => clearTimeout(timer);
  }, [burst]);

  const slot = drag?.moved ? drag.slot : selected;
  const piece = slot === null ? null : game.tray[slot];
  const aimFits = !!(piece && aim && fits(game.board, piece.shape, aim[0], aim[1]));
  const ghost = new Set(
    piece && aim ? SHAPES[piece.shape].squares.map(([r, c]) => (aim[0] + r) * SIZE + aim[1] + c) : [],
  );
  const clearing = aimFits ? wouldClear(game.board, piece!, aim![0], aim![1]) : new Set<number>();

  const reset = () => {
    setDrag(null);
    setSelected(null);
    setAim(null);
  };

  const place = (from: number, spot: [number, number]) => {
    const move = play(game, from, spot[0], spot[1]);
    if (!move) return;
    reset();
    if (move.lines) setBurst({ id: Date.now(), move });
    setStatus(
      `Placed at row ${spot[0] + 1}, column ${spot[1] + 1}. ${
        move.lines ? `Cleared ${move.lines} ${move.lines === 1 ? 'line' : 'lines'}. ` : ''
      }Score ${move.game.score}.`,
    );
    onMove(move);
    // The used tray button becomes disabled; keep the keyboard shortcuts working.
    boardRef.current?.focus({ preventScroll: true });
  };

  const pitch = () => (boardRef.current!.getBoundingClientRect().width + GAP) / SIZE;

  /** Best spot for a piece whose centre is at this point on the screen. */
  const spotAt = (p: Piece, x: number, y: number) => {
    const box = boardRef.current!.getBoundingClientRect();
    const s = SHAPES[p.shape];
    return nearest(game, p, (y - box.top) / pitch() - s.rows / 2, (x - box.left) / pitch() - s.cols / 2);
  };

  // The floating piece is centred on the pointer, raised clear of a finger.
  const dragCentreY = (d: Drag, y: number) =>
    d.touch ? y - liftAt(y) - (SHAPES[game.tray[d.slot]!.shape].rows * d.cell) / 2 : y;

  const floatAt = (d: Drag) =>
    `translate(${finger.current.x}px, ${dragCentreY(d, finger.current.y)}px) translate(-50%, -50%)`;

  const startDrag = (e: React.PointerEvent<HTMLButtonElement>, i: number) => {
    if (e.button !== 0 || drag || !game.tray[i] || game.status !== 'playing') return;
    suppressClick.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({
      slot: i,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      touch: e.pointerType !== 'mouse',
      cell: pitch() - GAP,
    });
  };

  const moveDrag = (e: React.PointerEvent, i: number) => {
    if (drag?.slot !== i || !game.tray[i]) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) <= 4) return;
    // The floating piece is moved directly; React only redraws when the piece would land somewhere else.
    finger.current = { x: e.clientX, y: e.clientY };
    if (floating.current) floating.current.style.transform = floatAt(drag);
    const next = spotAt(game.tray[i]!, e.clientX, dragCentreY(drag, e.clientY));
    setAim((was) => (was && next && was[0] === next[0] && was[1] === next[1] ? was : next));
    if (!drag.moved) {
      suppressClick.current = true;
      setSelected(null);
      setDrag({ ...drag, moved: true });
    }
  };

  const endDrag = (e: React.PointerEvent, i: number) => {
    if (drag?.slot !== i || !game.tray[i]) return;
    lastPointer.current = { x: e.clientX, y: e.clientY };
    const spot = drag.moved ? spotAt(game.tray[i]!, e.clientX, dragCentreY(drag, e.clientY)) : null;
    setDrag(null);
    if (drag.moved) setAim(null);
    if (spot) place(i, spot);
  };

  const select = (i: number, byKeyboard: boolean) => {
    const p = game.tray[i];
    if (!p || game.status !== 'playing') return;
    if (selected === i) return reset();
    const s = SHAPES[p.shape];
    setSelected(i);
    setStatus(`Piece ${i + 1} selected: ${describe(p)}.`);
    setAim(byKeyboard ? [Math.floor((SIZE - s.rows) / 2), Math.floor((SIZE - s.cols) / 2)] : null);
    if (byKeyboard) boardRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (['1', '2', '3'].includes(e.key)) return select(Number(e.key) - 1, true);
    if (e.key === 'Escape') return reset();
    if (selected === null || !piece || e.target !== boardRef.current) return;
    const steps: Record<string, [number, number]> = {
      ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
    };
    const s = SHAPES[piece.shape];
    const at = aim ?? [0, 0];
    if (steps[e.key]) {
      e.preventDefault();
      const row = Math.max(0, Math.min(SIZE - s.rows, at[0] + steps[e.key][0]));
      const col = Math.max(0, Math.min(SIZE - s.cols, at[1] + steps[e.key][1]));
      setAim([row, col]);
      setStatus(`Row ${row + 1}, column ${col + 1}, ${fits(game.board, piece.shape, row, col) ? 'fits' : 'blocked'}.`);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (aimFits) place(selected, at as [number, number]);
      else setStatus('The piece does not fit there.');
    }
  };

  const burstCells = new Map(burst?.move.cleared ?? []);
  const dragged = drag?.moved ? game.tray[drag.slot] : null;

  return (
    <div onKeyDown={onKeyDown} className="bb-play select-none">
      <div className="bb-info">{info}</div>
      <div className="bb-stage">
      <div className="bb-board relative rounded-lg bg-primary p-2">
        <div
          ref={boardRef}
          tabIndex={0}
          role="application"
          aria-label="Board, 8 by 8. Press 1, 2 or 3 to choose a piece, arrow keys to move it, Enter to place it."
          className="grid aspect-square grid-cols-8 rounded outline-none focus-visible:ring-2 focus-visible:ring-white"
          style={{ gap: GAP, gridTemplateRows: `repeat(${SIZE}, minmax(0, 1fr))` }}
          onPointerMove={(e) => {
            // Browsers also send this when the page changes under a still mouse; that must not undo the arrow keys.
            const still = lastPointer.current.x === e.clientX && lastPointer.current.y === e.clientY;
            lastPointer.current = { x: e.clientX, y: e.clientY };
            if (!still && selected !== null && piece && e.pointerType === 'mouse') {
              setAim(spotAt(piece, e.clientX, e.clientY));
            }
          }}
          onPointerLeave={(e) => {
            if (selected !== null && e.pointerType === 'mouse') setAim(null);
          }}
          onClick={(e) => {
            if (selected === null || !piece) return;
            const spot = spotAt(piece, e.clientX, e.clientY);
            if (spot) place(selected, spot);
            else setStatus('The piece does not fit there.');
          }}
        >
          {game.board.map((block, i) => {
            const popped = burstCells.get(i);
            const shown = ghost.has(i);
            return (
              <div key={i} className="relative min-h-0 min-w-0 rounded-[18%] bg-white/10" data-cell={i}>
                {block && <Square block={block} />}
                {shown && aimFits && piece && (
                  <span className={`absolute inset-0 rounded-[18%] opacity-60 ${COLOR_CLASSES[piece.color]}`} />
                )}
                {shown && !aimFits && <span className="absolute inset-0 rounded-[18%] border-2 border-red-400" />}
                {clearing.has(i) && <span className="absolute inset-0 rounded-[18%] bg-white/30 ring-2 ring-white" />}
                {popped && !popped.levee && (
                  <span
                    key={burst!.id}
                    className="pointer-events-none absolute inset-0 animate-out fade-out zoom-out-50 fill-mode-forwards duration-500 motion-reduce:hidden"
                  >
                    <Square block={popped} />
                  </span>
                )}
              </div>
            );
          })}
        </div>
        {burst && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <span
              key={burst.id}
              className="rounded-full bg-white px-4 py-1.5 text-lg font-bold text-slate-900 shadow-lg animate-in fade-in zoom-in-75 motion-reduce:animate-none"
            >
              +{burst.move.points}
              {burst.move.game.combo > 1 && ` · combo ×${burst.move.game.combo}`}
            </span>
          </div>
        )}
      </div>
      {overlay}
      </div>

      <div className="bb-tray grid grid-cols-3 gap-2" role="group" aria-label="Pieces to place">
        {game.tray.map((p, i) => {
          const stuck = !!p && !fitsAnywhere(game.board, p.shape);
          return (
            <button
              key={i}
              type="button"
              disabled={!p || game.status !== 'playing'}
              aria-pressed={selected === i}
              aria-label={p ? `Piece ${i + 1}: ${describe(p)}${stuck ? '. No room for it now' : ''}` : `Piece ${i + 1} placed`}
              onPointerDown={(e) => startDrag(e, i)}
              onPointerMove={(e) => moveDrag(e, i)}
              onPointerUp={(e) => endDrag(e, i)}
              onPointerCancel={reset}
              onContextMenu={(e) => e.preventDefault()}
              onClick={(e) => {
                if (suppressClick.current && e.detail !== 0) return;
                select(i, e.detail === 0);
              }}
              className={`relative flex h-[var(--tray-height)] touch-none items-center justify-center rounded-md border bg-background enabled:active:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                selected === i ? 'border-primary ring-2 ring-primary' : ''
              } ${p ? 'cursor-grab' : ''}`}
            >
              {p && (
                <span className={dragged && drag!.slot === i ? 'opacity-20' : ''}>
                  <PieceView piece={p} cell="var(--cell)" />
                </span>
              )}
              {stuck && (
                <Ban size={16} aria-hidden="true" data-stuck className="absolute right-1 top-1 text-muted-foreground" />
              )}
            </button>
          );
        })}
      </div>
      <div className="bb-help">
        {game.status === 'playing' && game.tray.some((p) => p && !fitsAnywhere(game.board, p.shape)) ? (
          <p className="text-sm text-muted-foreground">
            <Ban size={14} aria-hidden="true" className="mr-1 inline align-[-2px]" />
            No room for this piece yet. Place another and clear a line to make space.
          </p>
        ) : (
          help
        )}
        <p className="sr-only" role="status">{status}</p>
      </div>

      {dragged &&
        createPortal(
          <div
            className="pointer-events-none fixed left-0 top-0 z-50"
            ref={floating}
            style={{ transform: floatAt(drag!), willChange: 'transform' }}
          >
            <PieceView piece={dragged} cell={`${drag!.cell}px`} />
          </div>,
          document.body,
        )}
    </div>
  );
};

export default PlayField;
