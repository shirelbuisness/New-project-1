import { afterEach, expect, test } from 'vitest';
import { adsAvailable, adsSwitchedOn, showRewardedAd } from '../src/ads/ads.ts';

const fake = globalThis as { fakeAds?: boolean };
afterEach(() => { delete fake.fakeAds; });

test('ads are off unless the build asks for them', () => {
  expect(adsSwitchedOn({})).toBe(false);
  expect(adsSwitchedOn({ VITE_ADS: '', VITE_ADMOB_REWARDED: '' })).toBe(false);
  expect(adsSwitchedOn({ VITE_ADS: 'yes' })).toBe(false);
});

test('a test build or a real ad unit switches them on', () => {
  expect(adsSwitchedOn({ VITE_ADS: 'test' })).toBe(true);
  expect(adsSwitchedOn({ VITE_ADMOB_REWARDED: 'ca-app-pub-1/2' })).toBe(true);
});

test('outside the app there are no videos and nothing is rewarded', async () => {
  expect(adsAvailable()).toBe(false);
  expect(await showRewardedAd('hint')).toBe(false);
});

test('the browser stand-in rewards only when a test sets it', async () => {
  fake.fakeAds = true;
  expect(adsAvailable()).toBe(true);
  expect(await showRewardedAd('heart')).toBe(true);
});
