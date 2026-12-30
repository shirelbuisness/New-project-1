import { expect, test } from 'vitest';
import type { LevelData } from '../src/levels/types.ts';
import { dayNumber } from '../src/meta/day.ts';
import { namesForLevel } from '../src/meta/names.ts';
import { Duel } from '../src/rules/duel.ts';
import { findHint, hintSearch } from '../src/rules/hint.ts';
import { Match } from '../src/rules/match.ts';
import { currentDailyStreak, updateDailyStreak, updateWinStreak, WINS_FOR_SUPER } from '../src/rules/streaks.ts';
import { freshSave } from '../src/storage/storage.ts';
import level9 from '../src/levels/data/level-09.json';

const level = (discs: LevelData['discs'], shots = 4): LevelData => ({ id: 1, title: 't', board: 'square', shots, difficulty: 'easy', discs });
const toward = (m: Match, x: number, y: number, power = 80) => {
  const dx = x - m.striker.x, dy = y - m.striker.y, len = Math.hypot(dx, dy);
  return { x: m.striker.x, pullX: (-dx / len) * power, pullY: (-dy / len) * power };
};

test('the king climbs out once and falls for good the second time', () => {
  const m = new Match(level([{ type: 'black', x: 300, y: 104, king: true }]));
  m.playShot(toward(m, 300, 104));
  expect([m.remaining, m.body(1).active, m.status]).toEqual([1, true, 'playing']);
  m.playShot(toward(m, m.body(1).x, m.body(1).y));
  expect([m.remaining, m.status, m.fallen]).toEqual([0, 'won', [1]]);
});

test('the third star is for the queen falling last, or for no foul when there is no queen', () => {
  const stars = (type: 'white' | 'queen', fouls: number, queenLast: boolean) => {
    const m = new Match(level([{ type, x: 300, y: 104 }]));
    m.status = 'won';
    m.shotsUsed = 1;
    m.fouls = fouls;
    m.fallen = queenLast ? [1] : [];
    return m.stars;
  };
  expect([stars('white', 0, true), stars('white', 1, true)]).toEqual([3, 2]);
  expect([stars('queen', 1, true), stars('queen', 0, false)]).toEqual([3, 2]);
});

test('a sleeper only wakes on the first hit', () => {
  const m = new Match(level([{ type: 'white', x: 300, y: 104, sleeping: true }]));
  m.playShot(toward(m, 300, 104));
  expect([m.body(1).asleep, m.body(1).x, m.body(1).y, m.remaining]).toEqual([false, 300, 104, 1]);
});

test('the hint found in small pieces is the hint found at once', () => {
  const m = new Match(level9 as LevelData);
  const search = hintSearch(m.clone(), 120);
  let step = search.next(), pieces = 1;
  while (!step.done) { step = search.next(); pieces++; }
  expect(pieces).toBeGreaterThan(100);
  expect(step.value).toEqual(findHint(m, 120));
});

test('a duel changes turns on a miss and keeps the turn after your own disc', () => {
  const m = new Match(level([{ type: 'white', x: 300, y: 104 }, { type: 'black', x: 60, y: 200 }], 0));
  const duel = new Duel(m);
  duel.afterShot({ pocketed: [1], strikerFell: false, returnedKings: [], fouled: false });
  expect([duel.turn, duel.points.white]).toEqual(['white', 1]);
  duel.afterShot({ pocketed: [], strikerFell: false, returnedKings: [], fouled: false });
  expect(duel.turn).toBe('black');
});

test('every few first-try wins earns a super striker, and a fail starts over', () => {
  const save = freshSave();
  updateWinStreak(save, true, true);
  updateWinStreak(save, false, false);
  expect(save.winStreak).toBe(0);
  for (let i = 0; i < WINS_FOR_SUPER; i++) updateWinStreak(save, true, true);
  expect([save.superReady, save.winStreak]).toEqual([true, 0]);
});

test('the daily streak forgives one missed day a week', () => {
  const save = freshSave();
  for (const day of [100, 101, 103]) updateDailyStreak(save, day);
  expect(save.daily.streak).toBe(3);
  expect(currentDailyStreak(save, 104)).toBe(3);
  expect(currentDailyStreak(save, 105)).toBe(0);
  updateDailyStreak(save, 105);
  expect(save.daily.streak).toBe(1);
});

test('a new day starts at midnight in India', () => {
  const midnight = Date.UTC(2026, 0, 1, 18, 30);
  expect(dayNumber(midnight) - dayNumber(midnight - 1)).toBe(1);
});

test('no name appears twice on a board', () => {
  for (let id = 1; id <= 60; id++) expect(new Set(namesForLevel(id, 4)).size).toBe(4);
});
