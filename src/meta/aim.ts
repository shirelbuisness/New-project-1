// What the player can truthfully be told about their aim.
export const AIM_SHOTS = 20;

export const noteShot = (shots: number[], hit: boolean): number[] => [...shots, hit ? 1 : 0].slice(-AIM_SHOTS);

/** Percent of recent shots that pocketed something; null until there are enough. */
export const aimScore = (shots: number[]): number | null =>
  shots.length < 5 ? null : Math.round((shots.reduce((a, b) => a + b, 0) / shots.length) * 100);
