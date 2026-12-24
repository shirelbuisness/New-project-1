import type { LevelData } from './types.ts';

/** Four white, four black and the queen: nine discs, the most allowed. */
export const DUEL_BOARD: LevelData = {
  id: 0, title: 'Duel', board: 'square', shots: 0, difficulty: 'medium',
  discs: [
    { type: 'queen', x: 180, y: 226 },
    { type: 'white', x: 180, y: 162 }, { type: 'black', x: 180, y: 290 },
    { type: 'white', x: 116, y: 226 }, { type: 'black', x: 244, y: 226 },
    { type: 'black', x: 128, y: 170 }, { type: 'white', x: 232, y: 282 },
    { type: 'black', x: 232, y: 170 }, { type: 'white', x: 128, y: 282 },
  ],
};
