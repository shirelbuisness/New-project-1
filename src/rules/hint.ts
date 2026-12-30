// The golden arrow: tries many shots on a copy of the board and returns one
// that pockets the most and still does so when the aim is a little off.
import { seeded } from '../meta/random.ts';
import type { Match, Shot } from './match.ts';

export interface Hint { x: number; dirX: number; dirY: number; shot: Shot }

function make(x: number, degrees: number, power: number): Hint {
  const r = (degrees * Math.PI) / 180;
  const dirX = Math.cos(r), dirY = -Math.sin(r);
  return { x, dirX, dirY, shot: { x, pullX: -dirX * power, pullY: -dirY * power } };
}

const asleep = (m: Match): number => m.world.bodies.filter((b) => b.active && b.asleep).length;

function value(match: Match, shot: Shot): number {
  const after = match.clone();
  if (!after.playShot(shot)) return -100;
  if (after.status === 'won') return 100;
  // Waking a sleeper is progress too, though nothing drops.
  const woken = asleep(match) - asleep(after);
  return (match.remaining - after.remaining) * 10 + woken * 3 - (after.fouls - match.fouls) * 20 - (after.status === 'lost' ? 5 : 0);
}

export function findHint(match: Match, samples = 900): Hint | null {
  const search = hintSearch(match, samples);
  for (;;) {
    const step = search.next();
    if (step.done) return step.value;
  }
}

/** The same search, handed out in small pieces so a slow phone does not freeze. */
export function* hintSearch(match: Match, samples = 900): Generator<void, Hint | null> {
  const random = seeded(7 + match.shotsUsed);
  const { x1, x2 } = match.board.baseline;
  const tries: { x: number; a: number; p: number; v: number }[] = [];
  for (let i = 0; i < samples; i++) {
    const x = x1 + random() * (x2 - x1), a = 5 + random() * 170, p = 30 + random() * 90;
    const v = value(match, make(x, a, p).shot);
    if (v > 0) tries.push({ x, a, p, v });
    yield;
  }
  tries.sort((a, b) => b.v - a.v);
  let best: Hint | null = null, bestScore = 0;
  for (const t of tries.slice(0, 30)) {
    const score = [-3, -1.5, 0, 1.5, 3].reduce((n, off) => n + value(match, make(t.x, t.a + off, t.p).shot), 0);
    if (score > bestScore) { bestScore = score; best = make(t.x, t.a, t.p); }
    yield;
  }
  return best;
}
