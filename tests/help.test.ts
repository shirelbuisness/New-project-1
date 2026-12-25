import { expect, test } from 'vitest';
import { findHint } from '../src/rules/hint.ts';
import { Match } from '../src/rules/match.ts';
import { freshSave, nextLevelId } from '../src/storage/storage.ts';
import level3 from '../src/levels/data/level-03.json';
import type { LevelData } from '../src/levels/types.ts';

test('the golden arrow really pockets a disc', () => {
  const m = new Match(level3 as LevelData);
  const hint = findHint(m)!;
  const before = m.remaining;
  m.playShot(hint.shot);
  expect(m.remaining).toBeLessThan(before);
  expect(m.fouls).toBe(0);
});

test('a skipped level does not hold the player back', () => {
  const save = freshSave();
  save.stars = { 1: 3, 2: 3 };
  save.skipped[3] = true;
  expect(nextLevelId(save, 8)).toBe(4);
});
