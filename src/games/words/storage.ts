import { today } from '../day';
import type { Move, WordGame } from './engine';

/** The daily round in this browser. It stays here; a finished one is also sent to the ranking for signed-in players. */
export interface Daily {
  day: string;
  moves: Move[];
  /** Who this round counted for, so that it counts for one player only, and the stars the server gave. */
  ranked?: { name: string; stars: number };
}

const key = (game: WordGame) => `word-games-${game}`;

export function loadDaily(game: WordGame): Daily {
  try {
    const saved = JSON.parse(localStorage.getItem(key(game)) ?? 'null');
    if (saved?.day === today() && Array.isArray(saved.moves)) return saved;
  } catch {
    // Unreadable or blocked storage: start the round over.
  }
  return { day: today(), moves: [] };
}

export function saveDaily(game: WordGame, daily: Daily) {
  try {
    localStorage.setItem(key(game), JSON.stringify(daily));
  } catch {
    // Storage can be full or blocked; the game still works for this visit.
  }
}
