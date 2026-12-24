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
  { name: 'Courtyard', first: 1, last: 5, sky: ['#0f8b8d', '#0a5a72', '#1b2a5e'], taunts: ['Haha!', 'Missed me!', 'Hehehe!'], hat: 'party' },
  { name: 'Roundabout', first: 6, last: 10, sky: ['#4b2fc9', '#33208f', '#1a1452'], taunts: ['Beep beep!', 'Wrong turn!', 'U-turn, please!'], hat: 'shades' },
  { name: 'Bazaar', first: 11, last: 15, sky: ['#d1345b', '#8e1f63', '#3c1450'], taunts: ['No discount!', 'Too cheap!', 'Next customer!'], hat: 'straw' },
  { name: 'Monsoon', first: 16, last: 20, sky: ['#1f7a8c', '#22577a', '#14213d'], taunts: ['Splash!', 'So slippery!', 'Nice and dry!'], hat: 'umbrella' },
];

export function worldOf(levelId: number): WorldDef {
  return WORLDS.find((w) => levelId >= w.first && levelId <= w.last) ?? WORLDS[0];
}
