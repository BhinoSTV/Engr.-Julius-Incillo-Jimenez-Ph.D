/** The puzzle day changes at midnight in Manila for every player. */
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' });

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
