import type { Bumper, Crate, Point, Puddle } from '../physics/world.ts';

export type BoardName = 'square' | 'octagon' | 'circle' | 'circle5' | 'hexagon' | 'hourglass';

export type DiscType = 'white' | 'black' | 'queen';

export interface DiscData {
  type: DiscType;
  x: number;
  y: number;
  /** Big boss disc: comes back once, so it must be pocketed twice. */
  king?: boolean;
  /** Snoring disc: the first hit only wakes it. */
  sleeping?: boolean;
  /** Must NOT fall. If it falls, the level is lost. */
  baby?: boolean;
  /** Hops aside when aimed at for 2 seconds, once per shot. */
  shy?: boolean;
}

/** One level file. Add a new file in src/levels/data and it is in the game. */
export interface LevelData {
  id: number;
  title: string;
  hint?: string;
  board: BoardName;
  /** 0 means unlimited shots. */
  shots: number;
  /** Only for unlimited levels: most shots for 3 stars and for 2 stars. */
  starShots?: [number, number];
  difficulty: 'easy' | 'medium' | 'hard';
  discs: DiscData[];
  crates?: Crate[];
  puddles?: Puddle[];
  bumpers?: Bumper[];
  /** Optional pocket positions, replacing the board's own. */
  pockets?: Point[];
}
