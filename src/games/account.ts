import { useCallback, useEffect, useState } from 'react';

// Player accounts, shared by any game that has a ranking. The server side is worker/games.js.

export interface Rank {
  place: number;
  total: number;
}

export interface Player {
  /** The server's number for this player. */
  id: number;
  name: string;
  /** The name the password goes with. It differs from `name` only while a replaced name waits for a new one. */
  signIn: string;
  /** Has agreed to the current rules. */
  rules: boolean;
  /** The administrator replaced the name, and the player has not chosen another yet. */
  rename: boolean;
  suspended: boolean;
  /** Basin Blocks: best stars per level and best endless score. */
  stars: number[];
  bestEndless: number;
  /** Signs in with an ADAL account, so has no password here. */
  adal: boolean;
  /** Can sign in with Google. */
  google: boolean;
  /** Has a password here. Players who joined with Google or ADAL do not. */
  password: boolean;
  /** Places in the rankings; null before the first score there. */
  ranks: { levels: Rank | null; endless: Rank | null };
}

export class ApiError extends Error {
  /** `status` is 0 when the server could not be reached. */
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export async function api<T>(action: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/games/${action}`, body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) });
  } catch {
    throw new ApiError(0, 'No connection. Please try again when you are online.');
  }
  // The GitHub Pages copy and `npm run dev` have no server, so they answer with a web page instead.
  const data = response.headers.get('Content-Type')?.includes('json') ? await response.json().catch(() => null) : null;
  if (!data) throw new ApiError(response.status === 404 || response.ok ? 404 : 0, 'The ranking is not available right now.');
  if (!response.ok) throw new ApiError(response.status, data.error ?? 'Something went wrong. Please try again.');
  return data;
}

/** The page of the LMS that signs someone in and sends them back here with #adal. */
export const ADAL_DOOR = '/ADAL/games';

const RETURN_KEY = 'games-return';

/** ADAL sends everyone back to Basin Blocks. This remembers that they left from another game's page. */
export function goToAdal() {
  try {
    const { pathname, search } = window.location;
    if (pathname.endsWith('/basin-blocks')) sessionStorage.removeItem(RETURN_KEY);
    else sessionStorage.setItem(RETURN_KEY, JSON.stringify({ to: pathname + search, at: Date.now() }));
  } catch {
    // Without storage they only have to find their own way back.
  }
  window.location.href = ADAL_DOOR;
}

/** The page someone left for ADAL in the last 15 minutes, once. */
export function takeReturn(): string | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(RETURN_KEY) ?? 'null');
    sessionStorage.removeItem(RETURN_KEY);
    return saved && Date.now() - saved.at < 15 * 60 * 1000 && /^\/(?!\/)/.test(saved.to) ? saved.to : null;
  } catch {
    return null;
  }
}

/** A one-time pass from the LMS, for whoever is signed in to it in this browser; null when nobody is. */
export async function adalPass(): Promise<string | null> {
  const response = await fetch('/ADAL/api/games/pass', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  }).catch(() => null);
  const data = await response?.json().catch(() => null);
  if (response?.status === 401) return null;
  if (!data?.pass) throw new ApiError(response?.status ?? 0, data?.error ?? 'ADAL cannot be reached right now. Please try again later.');
  return data.pass;
}

/** Turns the password into a key on this device, slowly on purpose. The password itself is never sent. */
export async function stretch(name: string, password: string): Promise<string> {
  if (!crypto.subtle) throw new ApiError(0, 'This page is not secure, so it cannot sign you in. Open it with https:// at the start of the address.');
  const bytes = (s: string) => new TextEncoder().encode(s.normalize('NFKC'));
  const account = name.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
  const key = await crypto.subtle.importKey('raw', bytes(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', iterations: 600_000, salt: bytes(`drjuliusjimenez-games:${account}`) }, key, 256);
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('');
}

export type AccountState = 'loading' | 'unavailable' | 'offline' | 'guest' | 'player';

export function useAccount() {
  const [state, setState] = useState<AccountState>('loading');
  const [player, setPlayer] = useState<Player | null>(null);

  const accept = useCallback((next: Player | null) => {
    setPlayer(next);
    setState(next ? 'player' : 'guest');
  }, []);

  const refresh = useCallback(
    () =>
      api<{ player: Player | null }>('me')
        .then((data) => accept(data.player))
        .catch((e: ApiError) => setState(e.status === 404 ? 'unavailable' : 'offline')),
    [accept],
  );

  useEffect(() => {
    refresh();
    window.addEventListener('online', refresh);
    return () => window.removeEventListener('online', refresh);
  }, [refresh]);

  return { state, player, accept, refresh };
}
