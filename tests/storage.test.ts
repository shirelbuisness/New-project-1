import { afterEach, expect, test, vi } from 'vitest';
import { freshSave, loadSave } from '../src/storage/storage.ts';

const stored = (raw: string) => vi.stubGlobal('localStorage', { getItem: () => raw, setItem: () => {} });
afterEach(() => vi.unstubAllGlobals());

test('a damaged part of the save is replaced, the rest is kept', () => {
  stored('{"stars":null,"daily":null,"aim":"x","memory":5,"hints":7}');
  expect(loadSave()).toEqual({ ...freshSave(), hints: 7 });
});

test('an older daily record gets the missing fields', () => {
  stored('{"daily":{"streak":4}}');
  expect(loadSave().daily).toEqual({ ...freshSave().daily, streak: 4 });
});

test('hearts stay between 1 and 3', () => {
  stored('{"hearts":0}');
  expect(loadSave().hearts).toBe(3);
  stored('{"hearts":99}');
  expect(loadSave().hearts).toBe(3);
});

test('a good save comes back as it was', () => {
  const save = { ...freshSave(), stars: { 1: 3 }, hat: 'straw', atRisk: 5, hearts: 2 };
  stored(JSON.stringify(save));
  expect(loadSave()).toEqual(save);
});
