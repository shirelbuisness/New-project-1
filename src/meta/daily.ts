// A year of checked daily levels, made at build time by scripts/make-daily.ts.
// The day picks one, so everyone gets the same level without a server.
import type { LevelData } from '../levels/types.ts';

let cache: LevelData[] | null = null;

export async function dailyLevel(day: number): Promise<LevelData> {
  if (!cache) cache = (await import('../levels/daily.json')).default as unknown as LevelData[];
  return cache[day % cache.length];
}

/** Result as a short emoji line. It does not give the solution away. */
export function dailyResult(label: string, shots: number, stars: number, streak: number): string {
  const line = '🟢'.repeat(Math.min(6, shots)) + ' ' + '⭐'.repeat(stars);
  return `Carrom Faces, ${label}\n${line}${streak > 1 ? ` 🔥${streak}` : ''}`;
}
