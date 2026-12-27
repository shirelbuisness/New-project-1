// Saves progress on this device only. If storage is blocked (some in-app
// browsers do that), the game still works but forgets when it is closed.
import type { MemoryBook } from '../characters/memory.ts';
import type { HatName } from '../render/hats.ts';

const KEY = 'carrom-faces-v1';

export interface SaveData {
  /** Best stars per level id. */
  stars: Record<number, number>;
  /** Fails in a row per level id. */
  fails: Record<number, number>;
  /** Extra rangoli points per world, from today's target. */
  bonus: number[];
  /** The last day the bonus was given, per level id. */
  bonusDay: Record<number, number>;
  muted: boolean;
  vibration: boolean;
  hat: HatName | null;
  /** First-try wins in a row. */
  winStreak: number;
  /** A super striker is waiting for the next level. */
  superReady: boolean;
  /** The last day played, streak length, and recent days forgiven. */
  daily: { lastDay: number; streak: number; forgivenDay: number; results: Record<number, number> };
  seenTutorial: boolean;
  memory: MemoryBook;
  hearts: number;
  /** A level with a heart on the line: leaving it half way also costs one. */
  atRisk: number | null;
  /** Levels left behind after many tries; they can be played again from the map. */
  skipped: Record<number, boolean>;
  /** The last shots: 1 pocketed something, 0 did not. */
  aim: number[];
  /** Gold arrows to use when wanted; winning new levels earns more. */
  hints: number;
  /** Trick shots made so far. */
  tricks: number;
}

export function freshSave(): SaveData {
  return {
    stars: {}, fails: {}, bonus: [0, 0, 0, 0], bonusDay: {}, muted: false, vibration: true, hat: null,
    winStreak: 0, superReady: false, daily: { lastDay: 0, streak: 0, forgivenDay: 0, results: {} }, seenTutorial: false, memory: {}, hearts: 3, atRisk: null, skipped: {}, aim: [], hints: 2, tricks: 0,
  };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      return repair(parsed);
    }
  } catch { /* blocked or damaged: start fresh */ }
  return freshSave();
}

const kind = (v: unknown): string => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);

/** Keeps every saved part that has the right kind of value; the rest starts fresh. */
function repair(parsed: unknown): SaveData {
  const save = freshSave();
  if (kind(parsed) !== 'object') return save;
  const from = parsed as Record<string, unknown>, to = save as unknown as Record<string, unknown>;
  for (const key of Object.keys(to)) {
    const value = from[key];
    // These two start as null, so their kind is told apart here.
    const fits = key === 'hat' ? kind(value) === 'string' : key === 'atRisk' ? kind(value) === 'number' : kind(value) === kind(to[key]);
    if (fits) to[key] = key === 'daily' ? { ...save.daily, ...(value as object) } : value;
  }
  if (!(save.hearts >= 1 && save.hearts <= 3)) save.hearts = 3;
  return save;
}

export function writeSave(data: SaveData): void {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* keep playing without saving */ }
}

/** The first level not won yet (or the last level when all are won). */
export function nextLevelId(data: SaveData, lastLevel: number): number {
  for (let id = 1; id <= lastLevel; id++) if (!data.stars[id] && !data.skipped[id]) return id;
  return lastLevel;
}
