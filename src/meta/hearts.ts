// Three hearts give a level something to lose. Levels 1 and 2 are for learning
// and cost nothing, and so does replaying a level you have already won.
import { worldOf } from '../levels/worlds.ts';
import type { SaveData } from '../storage/storage.ts';

export const HEARTS = 3;
export const FIRST_RISKY_LEVEL = 3;

export const atStake = (save: SaveData, levelId: number): boolean =>
  levelId >= FIRST_RISKY_LEVEL && !save.stars[levelId] && !save.skipped[levelId];

/**
 * Takes one heart. When the last one goes, the current world has to be played
 * again (not the learning levels) and the hearts come back.
 */
export function loseHeart(save: SaveData, levelId: number): { restartAt: number | null } {
  save.hearts--;
  save.atRisk = null;
  if (save.hearts > 0) return { restartAt: null };
  const world = worldOf(levelId);
  const from = Math.max(world.first, FIRST_RISKY_LEVEL);
  for (let id = from; id <= world.last; id++) delete save.stars[id];
  save.hearts = HEARTS;
  return { restartAt: from };
}
