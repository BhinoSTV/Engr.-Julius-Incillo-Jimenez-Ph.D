// Kept apart from engine.ts, so the ranking page does not load the word list.

/**
 * How many ranking stars each star of a daily puzzle is worth, so 15, 10 or 5 in all. Results are stored as 3, 2 or 1
 * and multiplied where they are counted or shown, so changing this also changes the days already played.
 */
export const DAILY_WORTH = 5;
