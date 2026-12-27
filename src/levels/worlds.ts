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
  { name: 'Rooftop', first: 21, last: 25, sky: ['#e8702a', '#a53f2b', '#3b1f4a'], taunts: ['Fly a kite!', 'Too windy?', 'Over the wall!'], hat: 'party' },
  { name: 'Cricket', first: 26, last: 30, sky: ['#2f9e56', '#1d6f4a', '#123a3a'], taunts: ['Howzat!', 'Wide ball!', 'No run!'], hat: 'shades' },
  { name: 'Fairground', first: 31, last: 35, sky: ['#c2378f', '#6e2a9b', '#1f1650'], taunts: ['Roll up!', 'No prize!', 'Wheee!'], hat: 'straw' },
  { name: 'Station', first: 36, last: 40, sky: ['#3c6fb0', '#2b4478', '#171f3d'], taunts: ['Chai! Chai!', 'Missed the train!', 'Toot toot!'], hat: 'umbrella' },
  { name: 'Spice farm', first: 41, last: 45, sky: ['#b5622b', '#7a3b22', '#2e1a1a'], taunts: ['Achoo!', 'Too spicy!', 'Stay cool!'], hat: 'party' },
  { name: 'Festival', first: 46, last: 50, sky: ['#5a2a8c', '#2d1a5e', '#0f0c2e'], taunts: ['Boom!', 'So bright!', 'Sweets first!'], hat: 'shades' },
  { name: 'Hill station', first: 51, last: 55, sky: ['#4f8fa8', '#356072', '#1c2f3f'], taunts: ['Brrr!', 'Lost in fog!', 'Slow climb!'], hat: 'straw' },
  { name: 'Palace', first: 56, last: 60, sky: ['#a6192e', '#6b1140', '#27092b'], taunts: ['How common!', 'Bow first!', 'Not amused.'], hat: 'umbrella' },
];

export function worldOf(levelId: number): WorldDef {
  return WORLDS.find((w) => levelId >= w.first && levelId <= w.last) ?? WORLDS[0];
}
