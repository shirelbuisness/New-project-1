import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import type { LevelData } from '../src/levels/types.ts';
import { aimScore, AIM_SHOTS, noteShot } from '../src/meta/aim.ts';
import { WORLDS } from '../src/levels/worlds.ts';
import { MAX_SPEED } from '../src/physics/constants.ts';
import { drawRangoli } from '../src/render/rangoli.ts';
import { step, type World } from '../src/physics/world.ts';

const json = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

test('levels are numbered 1 to 60 with no gap', () => {
  const ids = readdirSync(new URL('../src/levels/data', import.meta.url)).map((f) => (json(`../src/levels/data/${f}`) as LevelData).id);
  expect(ids.sort((a, b) => a - b)).toEqual(Array.from({ length: 60 }, (_, i) => i + 1));
});

test('there is a daily board for every day of a year', () => {
  const days = json('../src/levels/daily.json') as LevelData[];
  expect(days.length).toBe(365);
  expect(days.every((d) => d.discs.length >= 2 && d.shots >= 2)).toBe(true);
});

const world = (vx: number): World => ({
  arena: {
    shape: { type: 'polygon', points: [{ x: 0, y: 0 }, { x: 400, y: 0 }, { x: 400, y: 400 }, { x: 0, y: 400 }] },
    pockets: [], crates: [], puddles: [], bumpers: [{ x: 200, y: 200, r: 20 }],
  },
  bodies: [{ id: 0, x: 159, y: 200, vx, vy: 0, r: 20, mass: 1, active: true, asleep: false }],
  steps: 0,
  moving: true,
});

test('a bumper sends a disc back faster, but never faster than a full shot', () => {
  const slow = world(300);
  step(slow, null);
  expect(-slow.bodies[0].vx).toBeGreaterThan(300);
  const fast = world(MAX_SPEED);
  step(fast, null);
  expect(Math.abs(fast.bodies[0].vx)).toBeLessThanOrEqual(MAX_SPEED);
});

test('the aim score counts only the last shots', () => {
  expect(aimScore([1, 1, 1, 1])).toBeNull();
  let shots: number[] = [];
  for (let i = 0; i < AIM_SHOTS; i++) shots = noteShot(shots, false);
  for (let i = 0; i < AIM_SHOTS / 2; i++) shots = noteShot(shots, true);
  expect(shots.length).toBe(AIM_SHOTS);
  expect(aimScore(shots)).toBe(50);
});

// The map crashed once for anyone who had won a level in the fifth world.
test('every world has colours for its rangoli', () => {
  const context = new Proxy({}, { get: () => () => {}, set: () => true }) as unknown as CanvasRenderingContext2D;
  for (let i = 0; i < WORLDS.length; i++) expect(() => drawRangoli(context, 208, i, 15)).not.toThrow();
});
