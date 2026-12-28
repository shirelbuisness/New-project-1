// Takes one shot away from each daily board where it stays fair: the checker
// still passes and an unsteady player still wins most first tries.
//   node scripts/harden-daily.ts <part> <parts>      writes .check/hard/<day>.json
//   node scripts/harden-daily.ts join                writes src/levels/daily.json
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { LevelData } from '../src/levels/types.ts';
import { check } from './checker.ts';
import { winRate } from './human.ts';

const FILE = new URL('../src/levels/daily.json', import.meta.url);
const OUT = new URL('../.check/hard/', import.meta.url);
const FLOOR = 0.65;

const days: LevelData[] = JSON.parse(readFileSync(FILE, 'utf8'));
const [a, b] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
if (a === 'join') {
  const all = days.map((_, i) => JSON.parse(readFileSync(new URL(`${i}.json`, OUT), 'utf8')));
  writeFileSync(FILE, JSON.stringify(all.map((r) => r.level)));
  const avg = (key: 'before' | 'after') => Math.round((all.reduce((n, r) => n + r[key], 0) / all.length) * 100);
  console.log(`harder: ${all.filter((r) => r.harder).length}/${all.length}, simulated ${avg('before')}% -> ${avg('after')}%`);
} else {
  for (let i = Number(a); i < days.length; i += Number(b)) {
    const level = days[i], before = winRate(level, 12, 250);
    const less = { ...level, shots: level.shots - 1 };
    const rate = less.shots >= 2 && check(less).pass ? winRate(less, 12, 250) : 0;
    const harder = rate >= FLOOR;
    writeFileSync(new URL(`${i}.json`, OUT), JSON.stringify({ level: harder ? less : level, before, after: harder ? rate : before, harder }));
  }
}
