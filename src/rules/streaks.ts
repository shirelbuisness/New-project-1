// Win streaks, the daily streak and rangoli points. Pure functions.
import type { SaveData } from '../storage/storage.ts';
import { WORLDS } from '../levels/worlds.ts';

export const WINS_FOR_SUPER = 3;
/** Points that complete one world's rangoli: 5 levels x 3 stars. */
export const RANGOLI_POINTS = 15;
/** Levels where the heavier striker makes winning harder (simulated), so the reward waits. */
export const NO_SUPER_LEVELS = [10, 13, 14, 15, 21, 24, 25, 27, 28, 35, 45, 54];

/** Call when a level ends. `firstTry` = won without failing or restarting. */
export function updateWinStreak(save: SaveData, won: boolean, firstTry: boolean): void {
  if (!won || !firstTry) { save.winStreak = 0; return; }
  save.winStreak++;
  if (save.winStreak >= WINS_FOR_SUPER) {
    save.winStreak = 0;
    save.superReady = true;
  }
}

/**
 * Call once when the daily challenge is won. A single missed day is forgiven,
 * at most once in any 7 days.
 */
export function updateDailyStreak(save: SaveData, day: number): void {
  const d = save.daily;
  if (day <= d.lastDay) return;
  const missed = day - d.lastDay - 1;
  if (d.streak > 0 && missed === 0) d.streak++;
  else if (d.streak > 0 && missed === 1 && day - d.forgivenDay >= 7) { d.streak++; d.forgivenDay = day; }
  else d.streak = 1;
  d.lastDay = day;
}

/** The streak as it stands today: 0 once it can no longer be continued. */
export function currentDailyStreak(save: SaveData, today: number): number {
  const { lastDay, streak, forgivenDay } = save.daily;
  const missed = today - lastDay - 1;
  if (missed <= 0) return streak;
  return missed === 1 && today - forgivenDay >= 7 ? streak : 0;
}

/** Stars plus bonus points for one world, never more than the pattern needs. */
export function rangoliPoints(save: SaveData, world: number): number {
  let n = save.bonus[world] ?? 0;
  for (let id = WORLDS[world].first; id <= WORLDS[world].last; id++) n += save.stars[id] ?? 0;
  return Math.min(RANGOLI_POINTS, n);
}

export function isWorldFinished(save: SaveData, world: number): boolean {
  return (save.stars[WORLDS[world].last] ?? 0) > 0;
}
