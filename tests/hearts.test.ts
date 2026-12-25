import { expect, test } from 'vitest';
import { atStake, HEARTS, loseHeart } from '../src/meta/hearts.ts';
import { freshSave } from '../src/storage/storage.ts';

test('learning levels and won levels cost nothing', () => {
  const save = freshSave();
  save.stars[4] = 2;
  expect([1, 2, 3, 4].map((id) => atStake(save, id))).toEqual([false, false, true, false]);
});

test('losing the last heart sends you back to the start of the world', () => {
  const save = freshSave();
  save.stars = { 1: 3, 2: 3, 3: 1, 4: 2 };
  expect(loseHeart(save, 5).restartAt).toBeNull();
  expect(loseHeart(save, 5).restartAt).toBeNull();
  expect(loseHeart(save, 5).restartAt).toBe(3);
  expect(save.stars).toEqual({ 1: 3, 2: 3 });
  expect(save.hearts).toBe(HEARTS);
});
