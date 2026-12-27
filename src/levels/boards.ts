import type { Arena, BoardShape, Point } from '../physics/world.ts';
import type { BoardName, LevelData } from './types.ts';

export interface BoardDef {
  shape: BoardShape;
  pockets: Point[];
  baseline: { y: number; x1: number; x2: number };
}

const poly = (...p: [number, number][]): BoardShape =>
  ({ type: 'polygon', points: p.map(([x, y]) => ({ x, y })) });
const pts = (...p: [number, number][]): Point[] => p.map(([x, y]) => ({ x, y }));

export const BOARDS: Record<BoardName, BoardDef> = {
  square: {
    shape: poly([0, 0], [360, 0], [360, 480], [0, 480]),
    pockets: pts([30, 30], [330, 30], [30, 450], [330, 450]),
    baseline: { y: 402, x1: 87, x2: 273 },
  },
  // World 2: a rectangle with the corners cut off.
  octagon: {
    shape: poly([70, 0], [290, 0], [360, 70], [360, 410], [290, 480], [70, 480], [0, 410], [0, 70]),
    pockets: pts([54, 54], [306, 54], [54, 426], [306, 426]),
    baseline: { y: 402, x1: 108, x2: 252 },
  },
  circle: {
    shape: { type: 'circle', x: 180, y: 240, r: 180 },
    pockets: pts([74, 134], [286, 134], [74, 346], [286, 346]),
    baseline: { y: 356, x1: 126, x2: 234 },
  },
  circle5: {
    shape: { type: 'circle', x: 180, y: 240, r: 180 },
    pockets: pts([180, 90], [323, 194], [268, 361], [92, 361], [37, 194]),
    baseline: { y: 344, x1: 130, x2: 230 },
  },
  hexagon: {
    shape: poly([180, 0], [360, 120], [360, 360], [180, 480], [0, 360], [0, 120]),
    pockets: pts([180, 37], [329, 137], [329, 343], [180, 443], [31, 343], [31, 137]),
    baseline: { y: 372, x1: 115, x2: 245 },
  },
  hourglass: {
    shape: poly([0, 0], [360, 0], [360, 140], [262, 235], [360, 330], [360, 480],
      [0, 480], [0, 330], [98, 235], [0, 140]),
    pockets: pts([30, 30], [330, 30], [30, 450], [330, 450]),
    baseline: { y: 402, x1: 87, x2: 273 },
  },
};

export function buildArena(level: LevelData): Arena {
  const board = BOARDS[level.board];
  return {
    shape: board.shape,
    pockets: level.pockets ?? board.pockets,
    crates: level.crates ?? [],
    puddles: level.puddles ?? [],
    bumpers: level.bumpers ?? [],
  };
}
