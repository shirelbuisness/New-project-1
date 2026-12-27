// A player who picks a good shot but whose finger is off by about 2.5 degrees
// and 8% of the power. Says how often such a player wins a level in one try.
import { seeded } from '../src/meta/random.ts';
import { Match, type Shot } from '../src/rules/match.ts';
import type { LevelData } from '../src/levels/types.ts';

interface Aim { x: number; a: number; p: number }
const shot = (s: Aim): Shot => ({ x: s.x, pullX: -Math.cos(s.a) * s.p, pullY: Math.sin(s.a) * s.p });
const asleep = (m: Match): number => m.world.bodies.filter((b) => b.active && b.asleep).length;

export function winRate(level: LevelData, games = 24, samples = 350, superStriker = false): number {
  const rnd = seeded(level.id * 77);
  const gauss = (): number => Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd());
  const noisy = (s: Aim): Aim => ({ x: s.x, a: s.a + (gauss() * 2.5 * Math.PI) / 180, p: s.p * (1 + gauss() * 0.08) });
  const value = (m: Match, s: Aim): number => {
    const c = m.clone();
    if (!c.playShot(shot(s))) return -9;
    if (c.status === 'won') return 10;
    if (c.status === 'lost') return -5;
    return m.remaining - c.remaining + 0.5 * (asleep(m) - asleep(c)) - (c.fouls - m.fouls) * 2;
  };
  const cache = new Map<string, Aim>();
  const plan = (m: Match): Aim => {
    const key = m.world.bodies.map((b) => `${b.active ? 1 : 0}${b.x.toFixed(0)},${b.y.toFixed(0)}`).join('|') + m.shotsUsed;
    const hit = cache.get(key);
    if (hit) return hit;
    const { x1, x2 } = m.board.baseline;
    const all = Array.from({ length: samples }, () => {
      const s = { x: x1 + rnd() * (x2 - x1), a: ((rnd() < 0.85 ? 5 + rnd() * 170 : rnd() * 360) * Math.PI) / 180, p: 30 + rnd() * 90 };
      return { s, v: value(m, s) };
    });
    all.sort((a, b) => b.v - a.v);
    let best = all[0].s, bestValue = -99;
    for (const { s } of all.slice(0, 18)) {
      let v = 0;
      for (let i = 0; i < 10; i++) v += value(m, noisy(s));
      if (v > bestValue) { bestValue = v; best = s; }
    }
    cache.set(key, best);
    return best;
  };
  let wins = 0;
  for (let g = 0; g < games; g++) {
    const m = new Match(level, { superStriker });
    for (let n = 0; n < 12 && m.status === 'playing'; n++) m.playShot(shot(noisy(plan(m))));
    if (m.status === 'won') wins++;
  }
  return wins / games;
}
