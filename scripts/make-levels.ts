// Builds levels 21-60 and a year of daily boards: random layouts until one passes
// the level checker. Existing files are kept, so it can be stopped and resumed.
//   node scripts/make-levels.ts levels 21 22 23
//   node scripts/make-levels.ts daily 0 4      (part 0 of 4)
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { seeded } from '../src/meta/random.ts';
import type { LevelData } from '../src/levels/types.ts';
import { check } from './checker.ts';
import { winRate } from './human.ts';
import { layOut, type Plan } from './layout.ts';
import { dailyPlan, PLANS } from './plans.ts';

const DATA = new URL('../src/levels/data/', import.meta.url);
const DAILY = new URL('../.check/daily/', import.meta.url);
const WANTED = { easy: 0.8, medium: 0.7, hard: 0.55 };
export const DAYS = 365;

/** A passing level with `spare` shots beyond the checker's solution, or null. */
function attempt(id: number, plan: Plan, rnd: () => number, spare: number): LevelData | null {
  const level = layOut(id, plan, rnd);
  if (!level) return null;
  const first = check(level);
  if (!first.winnable) return null;
  level.shots = Math.max(2, first.used + spare);
  return check(level).pass ? level : null;
}

function makeLevel(id: number): void {
  const file = new URL(`level-${id}.json`, DATA);
  if (existsSync(file)) return;
  const rnd = seeded(id * 131), start = Date.now();
  let plan = PLANS[id - 21];
  for (let n = 1; n < 2000; n++) {
    // A boss that will not come out hard enough is shipped as medium.
    if (plan.difficulty === 'hard' && Date.now() - start > 90000) plan = { ...plan, difficulty: 'medium' };
    const level = attempt(id, plan, rnd, 2);
    if (!level) continue;
    let rate = winRate(level);
    while (rate < WANTED[level.difficulty] && level.shots < 9) {
      level.shots++;
      rate = winRate(level);
    }
    if (rate < WANTED[level.difficulty] || !check(level).pass) continue;
    writeFileSync(file, JSON.stringify(level));
    console.log(`level ${id} shots=${level.shots} ${level.difficulty} simulated=${Math.round(rate * 100)}% layouts=${n} ${Math.round((Date.now() - start) / 1000)}s`);
    return;
  }
  console.log(`level ${id} NOT made`);
}

function makeDaily(part: number, parts: number): void {
  mkdirSync(DAILY, { recursive: true });
  for (let day = part; day < DAYS; day += parts) {
    const file = new URL(`${day}.json`, DAILY);
    if (existsSync(file)) continue;
    const rnd = seeded(5000 + day);
    for (let n = 0; n < 2000; n++) {
      const level = attempt(1000 + day, dailyPlan(rnd), rnd, 3);
      if (!level) continue;
      writeFileSync(file, JSON.stringify(level));
      break;
    }
    if (day % 40 < parts) console.log(`daily ${day}`);
  }
  const made = readdirSync(DAILY).length;
  if (made === DAYS) {
    const all = Array.from({ length: DAYS }, (_, day) => JSON.parse(readFileSync(new URL(`${day}.json`, DAILY), 'utf8')));
    writeFileSync(new URL('../src/levels/daily.json', import.meta.url), JSON.stringify(all));
    console.log('daily.json written');
  }
}

const [what, ...rest] = process.argv.slice(2);
if (what === 'levels') for (const id of rest) makeLevel(Number(id));
if (what === 'daily') makeDaily(Number(rest[0]), Number(rest[1]));
