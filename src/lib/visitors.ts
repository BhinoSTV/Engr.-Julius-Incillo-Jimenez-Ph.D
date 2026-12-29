/**
 * Counts this visit once per page load, whichever page was opened, and resolves to the total.
 * Null where the counter does not run (GitHub Pages copy, `npm run dev`) or cannot be reached.
 */
export const visitorCount: Promise<number | null> = fetch('/api/visitors', { method: 'POST' })
  .then((response) => (response.ok ? response.json() : null))
  .then((data) => (typeof data?.visitors === 'number' ? data.visitors : null))
  .catch(() => null);
