import { useEffect, useState } from 'react';

// People someone chose not to see. Kept on this device only, so guests can do it too and nobody is told.

const KEY = 'games-hidden';
const CHANGED = 'games-hidden-changed';

/** A nickname in the rankings (player) or a name in a class ladder (member), with the server's number for it. */
export type HiddenKey = `player:${number}` | `member:${number}`;

const read = (): string[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

export function setHidden(key: HiddenKey, hide: boolean) {
  const next = read().filter((k) => k !== key);
  if (hide) next.push(key);
  try {
    localStorage.setItem(KEY, JSON.stringify(next.slice(-500)));
  } catch {
    // Without storage nothing can be remembered.
  }
  window.dispatchEvent(new Event(CHANGED));
}

export function useHidden() {
  const [keys, setKeys] = useState(read);
  useEffect(() => {
    const update = () => setKeys(read());
    window.addEventListener(CHANGED, update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener(CHANGED, update);
      window.removeEventListener('storage', update);
    };
  }, []);
  return (key: HiddenKey) => keys.includes(key);
}
