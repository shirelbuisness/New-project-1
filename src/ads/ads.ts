// PLACEHOLDER. Version 1 has no ads and no payments. A real provider can be
// connected here later without touching the game (see MORNING.md first: the
// rules for players under 18 must be checked before that).
export type RewardKind = 'extra_shot' | 'hint';

/** False until a provider exists, so the game shows no ad buttons. */
export const adsAvailable = false;

/** Resolves to true only if the player watched the whole ad. */
export async function showRewardedAd(_kind: RewardKind): Promise<boolean> { return false; }

/** Only between levels, only after level 10, never after a failure. */
export function mayShowBetweenLevels(levelJustWon: number, removeAdsBought: boolean): boolean {
  return adsAvailable && levelJustWon > 10 && !removeAdsBought;
}
export async function showBetweenLevelsAd(): Promise<void> { /* nothing yet */ }

export async function buyRemoveAds(): Promise<boolean> { return false; }
