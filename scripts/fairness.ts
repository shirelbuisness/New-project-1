// How often does a player with an unsteady finger win in one try?
//   node scripts/fairness.ts levels|super|daily <part> <parts>
import { readFileSync } from 'node:fs';
import type { LevelData } from '../src/levels/types.ts';
import { winRate } from './human.ts';

const [what, part, parts] = process.argv.slice(2);
const json = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const all: LevelData[] = what === 'daily' ? json('../src/levels/daily.json')
  : Array.from({ length: 60 }, (_, i) => json(`../src/levels/data/level-${String(i + 1).padStart(2, '0')}.json`));
for (let i = Number(part); i < all.length; i += Number(parts)) {
  const rate = what === 'daily' ? winRate(all[i], 12, 250) : winRate(all[i], 24, 350, what === 'super');
  console.log(JSON.stringify({ id: all[i].id, rate: Math.round(rate * 100) }));
}
