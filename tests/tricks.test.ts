import { expect, test } from 'vitest';
import type { PhysicsEvent } from '../src/physics/world.ts';
import { trickOf } from '../src/rules/tricks.ts';

const hit = (a: number, b: number): PhysicsEvent => ({ type: 'hit', t: 0, a, b, speed: 300, x: 0, y: 0 });
const wall = (id: number, speed: number): PhysicsEvent => ({ type: 'wall', t: 0, id, speed, x: 0, y: 0 });
const pocket = (id: number): PhysicsEvent => ({ type: 'pocket', t: 0, id, pocket: 0 });

test('a straight shot is not a trick', () => expect(trickOf([hit(0, 1), pocket(1)], 1)).toBeNull());
test('off the wall is a bank shot, a brush is not', () => {
  expect(trickOf([hit(0, 1), wall(1, 300), pocket(1)], 1)).toBe('bank');
  expect(trickOf([hit(0, 1), wall(1, 50), pocket(1)], 1)).toBeNull();
});
test('knocked in by another disc is a chain shot', () => expect(trickOf([hit(0, 1), hit(1, 2), pocket(2)], 2)).toBe('combo'));
test('what happens after it fell does not count', () => expect(trickOf([hit(0, 1), pocket(1), wall(1, 300)], 1)).toBeNull());
