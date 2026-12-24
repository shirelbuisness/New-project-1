// "Today" is always the date in India, so everyone gets the same daily level.
const INDIA_OFFSET_MS = 5.5 * 3600 * 1000;
const DAY_MS = 24 * 3600 * 1000;

/** Whole days since 1 January 1970, counted in Indian time. */
export function dayNumber(now: number = Date.now()): number {
  return Math.floor((now + INDIA_OFFSET_MS) / DAY_MS);
}

export function dayLabel(day: number): string {
  return new Date(day * DAY_MS).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}
