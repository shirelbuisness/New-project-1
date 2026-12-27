// Random disc and obstacle positions for a planned level.
import { BOARDS, buildArena } from '../src/levels/boards.ts';
import type { BoardName, DiscData, LevelData } from '../src/levels/types.ts';
import { isFree, type Body } from '../src/physics/world.ts';

export type Disc = Omit<DiscData, 'x' | 'y'>;
export interface Plan {
  title: string; hint?: string; board: BoardName; difficulty: LevelData['difficulty']; discs: Disc[];
  crates?: number; puddles?: number; bumpers?: number; five?: boolean;
}

const FIVE = [{ x: 180, y: 40 }, { x: 40, y: 215 }, { x: 320, y: 215 }, { x: 54, y: 426 }, { x: 306, y: 426 }];

/** One random layout, or null when the pieces did not fit. */
export function layOut(id: number, plan: Plan, rnd: () => number): LevelData | null {
  const between = (a: number, z: number): number => Math.round(a + rnd() * (z - a));
  const base = BOARDS[plan.board].baseline;
  const level: LevelData = { id, title: plan.title, board: plan.board, shots: 8, difficulty: plan.difficulty, discs: [] };
  if (plan.hint) level.hint = plan.hint;
  if (plan.five) level.pockets = FIVE;
  if (plan.crates) level.crates = Array.from({ length: plan.crates }, () => { const w = between(50, 100); return { x: between(65, 295 - w), y: between(205, 270), w, h: 22 }; });
  if (plan.puddles) level.puddles = Array.from({ length: plan.puddles }, () => ({ x: between(90, 270), y: between(120, 300), r: between(32, 46) }));
  if (plan.bumpers) level.bumpers = Array.from({ length: plan.bumpers }, () => ({ x: between(80, 280), y: between(110, 290), r: between(14, 20) }));
  const arena = buildArena(level);
  const bumpers = arena.bumpers;
  if (bumpers.some((a, i) => bumpers.some((b, j) => j > i && Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r + 46))) return null;
  const placed: Body[] = [];
  for (const d of plan.discs) {
    const r = d.king ? 27 : d.baby ? 14 : 20;
    for (let k = 0; k < 200; k++) {
      const x = between(30, 330), y = between(70, base.y - 100);
      if (!isFree(arena, placed, x, y, r + 8, -1)) continue;
      if (arena.pockets.some((p) => Math.hypot(p.x - x, p.y - y) < 66)) continue;
      placed.push({ id: placed.length, x, y, r, active: true } as Body);
      level.discs.push({ ...d, x, y });
      break;
    }
  }
  return level.discs.length === plan.discs.length ? level : null;
}
