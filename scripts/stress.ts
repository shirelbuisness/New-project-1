// Thousands of random shots on every board, looking for physics glitches and
// states a player could not get out of.
//   node scripts/stress.ts [games per board]
import { readdirSync, readFileSync } from 'node:fs';
import { DT, MAX_SHOT_SECONDS, POCKET_R } from '../src/physics/constants.ts';
import { insideBoard, isFree } from '../src/physics/world.ts';
import { seeded } from '../src/meta/random.ts';
import { Match, STRIKER_ID } from '../src/rules/match.ts';
import type { LevelData } from '../src/levels/types.ts';

const DATA = new URL('../src/levels/data/', import.meta.url);
const levels: LevelData[] = readdirSync(DATA).sort().map((f) => JSON.parse(readFileSync(new URL(f, DATA), 'utf8')));
const daily: LevelData[] = JSON.parse(readFileSync(new URL('../src/levels/daily.json', import.meta.url), 'utf8'));
const games = Number(process.argv[2] ?? 40);
const found = new Map<string, { count: number; example: string }>();
const note = (what: string, where: string): void => {
  const f = found.get(what) ?? { count: 0, example: where };
  f.count++;
  found.set(what, f);
};
let shots = 0;

/** Problems with a board at rest. */
function inspect(m: Match, where: string): void {
  const up = m.world.bodies.filter((b) => b.active && b.id !== STRIKER_ID);
  for (const b of up) {
    if (!Number.isFinite(b.x + b.y)) note('position is not a number', where);
    else if (!insideBoard(m.world.arena.shape, b.x, b.y, b.r - 1.5)) note('disc rests outside the board', where);
    for (const o of up) if (o.id > b.id && Math.hypot(o.x - b.x, o.y - b.y) < o.r + b.r - 3) note('discs rest on top of each other', where);
    for (const c of m.world.arena.crates) {
      if (Math.hypot(b.x - Math.max(c.x, Math.min(c.x + c.w, b.x)), b.y - Math.max(c.y, Math.min(c.y + c.h, b.y))) < b.r - 3) note('disc rests inside a crate', where);
    }
    for (const p of m.world.arena.bumpers) if (Math.hypot(b.x - p.x, b.y - p.y) < b.r + p.r - 3) note('disc rests inside a bumper', where);
    for (const p of m.world.arena.pockets) if (Math.hypot(b.x - p.x, b.y - p.y) < POCKET_R - 0.5) note('disc rests in a pocket without falling', where);
  }
  const s = m.striker;
  if (m.status === 'playing' && !isFree(m.world.arena, m.world.bodies, s.x, s.y, s.r, STRIKER_ID)) note('striker starts overlapping something', where);
}

for (const [i, level] of [...levels, ...daily].entries()) {
  const rnd = seeded(900 + i);
  const name = level.title === 'Daily' ? `daily ${level.id}` : `level ${level.id}`;
  inspect(new Match(level), `${name} at start`);
  for (let g = 0; g < (level.title === 'Daily' ? Math.ceil(games / 8) : games); g++) {
    const m = new Match(level);
    for (let n = 0; n < 12 && m.status === 'playing'; n++) {
      const { x1, x2 } = m.board.baseline;
      const a = rnd() * Math.PI * 2, p = 20 + rnd() * 110;
      const before = m.shotsUsed;
      const shot = { x: x1 + rnd() * (x2 - x1), pullX: Math.cos(a) * p, pullY: Math.sin(a) * p };
      if (!m.playShot(shot)) continue;
      shots++;
      const where = `${name} game ${g} shot ${n}`;
      if (m.world.steps * DT >= MAX_SHOT_SECONDS) note('shot never settled', where);
      if (m.shotsUsed <= before) note('shot was not counted', where);
      if (m.status === 'playing' && m.level.shots > 0 && m.shotsLeft <= 0) note('no shots left but still playing', where);
      if (m.status === 'playing' && m.remaining === 0) note('nothing left but still playing', where);
      inspect(m, where);
    }
  }
}
console.log(`${shots} shots on ${levels.length} levels and ${daily.length} daily boards`);
console.log(found.size ? [...found].map(([k, v]) => `PROBLEM ${k}: ${v.count} times, e.g. ${v.example}`).join('\n') : 'no problems');
