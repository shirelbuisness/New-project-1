// Collects every JSON file in ./data, so a new level needs no code.
import type { LevelData } from './types.ts';

const files = import.meta.glob<LevelData>('./data/level-*.json', { eager: true, import: 'default' });

export const LEVELS: LevelData[] = Object.values(files).sort((a, b) => a.id - b.id);

export function getLevel(id: number): LevelData {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0];
}
