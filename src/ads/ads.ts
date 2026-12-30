// Rewarded videos only: the player taps to watch one and gets a hint or keeps
// their place. Nothing is ever shown on its own. Before real ads go live, the
// rules for players under 18 must be checked (see docs/RELEASE_PLAN_HE.md).
import { Capacitor } from '@capacitor/core';

export type RewardKind = 'hint' | 'heart';

/** Google's public test ids. Real ones come from an AdMob account. */
const TEST_UNIT = 'ca-app-pub-3940256099942544/5224354917';
const unit = (): string => import.meta.env?.VITE_ADMOB_REWARDED || TEST_UNIT;

/** In the browser with #test, `window.fakeAds = true` stands in for a video. */
const faked = (): boolean => (globalThis as { fakeAds?: boolean }).fakeAds === true;

/**
 * Off unless a build asks for ads: VITE_ADMOB_REWARDED holds the real ad unit,
 * or VITE_ADS=test shows Google's test videos. So test ads can never reach a
 * store build by accident.
 */
export const adsSwitchedOn = (env: Record<string, unknown>): boolean =>
  env.VITE_ADS === 'test' || Boolean(env.VITE_ADMOB_REWARDED);

/** Videos exist only in the Android app, and only when switched on. */
export const adsAvailable = (): boolean =>
  faked() || (Capacitor.isNativePlatform() && adsSwitchedOn(import.meta.env ?? {}));

let ready: Promise<void> | null = null;
let busy = false;

/** Resolves to true only if the player watched enough to earn the reward. */
export async function showRewardedAd(_kind: RewardKind): Promise<boolean> {
  if (faked()) return true;
  if (!adsAvailable() || busy) return false;
  busy = true;
  const listeners: { remove(): Promise<void> }[] = [];
  try {
    const { AdMob, MaxAdContentRating, RewardAdPluginEvents } = await import('@capacitor-community/admob');
    const isTesting = unit() === TEST_UNIT;
    // A failed start is forgotten, so the next tap tries again.
    ready ??= AdMob.initialize({ initializeForTesting: isTesting, maxAdContentRating: MaxAdContentRating.General })
      .catch((e: unknown) => { ready = null; throw e; });
    await ready;
    // npa: ads that are not tailored to the person.
    await AdMob.prepareRewardVideoAd({ adId: unit(), isTesting, npa: true });
    let earned = false;
    let done: (value: boolean) => void = () => undefined;
    const closed = new Promise<boolean>((resolve) => { done = resolve; });
    listeners.push(
      await AdMob.addListener(RewardAdPluginEvents.Rewarded, () => { earned = true; }),
      await AdMob.addListener(RewardAdPluginEvents.Dismissed, () => done(earned)),
      await AdMob.addListener(RewardAdPluginEvents.FailedToShow, () => done(false)),
    );
    // Closing early leaves this unresolved, so the Dismissed event decides.
    void AdMob.showRewardVideoAd().catch(() => done(false));
    return await closed;
  } catch {
    return false;
  } finally {
    busy = false;
    for (const l of listeners) void l.remove();
  }
}
