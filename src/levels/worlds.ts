export interface WorldDef {
  name: string;
  first: number;
  last: number;
  /** Background gradient, top to bottom. */
  sky: [string, string, string];
  /** What discs shout when you miss. */
  taunts: string[];
  hat: 'party' | 'shades' | 'straw' | 'umbrella';
}

export const WORLDS: WorldDef[] = [
  { name: 'Courtyard', first: 1, last: 5, sky: ['#6a22c9', '#c6237f', '#ff7a2f'], taunts: ['Haha!', 'Missed me!', 'Hehehe!'], hat: 'party' },
  { name: 'Roundabout', first: 6, last: 10, sky: ['#3d2bc4', '#b02596', '#ff6a4a'], taunts: ['Beep beep!', 'Wrong turn!', 'U-turn, please!'], hat: 'shades' },
  { name: 'Bazaar', first: 11, last: 15, sky: ['#8a1fb0', '#dd2b62', '#ffa02a'], taunts: ['No discount!', 'Too cheap!', 'Next customer!'], hat: 'straw' },
  { name: 'Monsoon', first: 16, last: 20, sky: ['#3a2ab0', '#7f2aa8', '#f0607a'], taunts: ['Splash!', 'So slippery!', 'Nice and dry!'], hat: 'umbrella' },
];

export function worldOf(levelId: number): WorldDef {
  return WORLDS.find((w) => levelId >= w.first && levelId <= w.last) ?? WORLDS[0];
}
