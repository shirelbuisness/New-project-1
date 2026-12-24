// The level checker's engine: beam search over real shots, without graphics.
import { seeded } from '../src/meta/random.ts';
import { Match, type Shot } from '../src/rules/match.ts';
import type { LevelData } from '../src/levels/types.ts';

export const TOLERANCE = { easy: 3, medium: 2.5, hard: 2 } as const;
/** The difficulty score each planned level of difficulty should fall in. */
export const BANDS = { easy: [0, 40], medium: [25, 65], hard: [45, 90] } as const;
const SAMPLES = 2500;
const BEAM = 12;
const TOL_STEPS = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6];

interface Aim { x: number; angle: number; power: number }
const toShot = (a: Aim): Shot => {
  const r = (a.angle * Math.PI) / 180;
  // `angle` is where the striker goes (90 = straight up); the pull is opposite.
  return { x: a.x, pullX: -Math.cos(r) * a.power, pullY: Math.sin(r) * a.power };
};

function play(m: Match, a: Aim): { m: Match; got: number; fell: boolean } {
  const c = m.clone();
  const before = c.remaining;
  const r = c.playShot(toShot(a))!;
  return { m: c, got: before - c.remaining, fell: r.strikerFell };
}

/** Largest aiming error, in degrees, that still pockets as many discs. */
function tolerance(m: Match, a: Aim, got: number): number {
  let ok = 0;
  for (const d of TOL_STEPS) {
    if ([-d, d].every((e) => { const r = play(m, { ...a, angle: a.angle + e }); return r.got >= got && r.m.status !== 'lost'; })) ok = d;
    else break;
  }
  return ok;
}

function sample(m: Match, random: () => number): Aim {
  const { x1, x2 } = m.board.baseline;
  // Mostly upward shots, some in every direction (for bank shots).
  const angle = random() < 0.85 ? 5 + random() * 170 : random() * 360;
  return { x: x1 + random() * (x2 - x1), angle, power: 30 + random() * 90 };
}

/** How good a position is for the next shot: discs left, then distance to pockets. */
function score(m: Match): number {
  let far = 0;
  for (const d of m.targets) {
    if (d.lives === 0) continue;
    const b = m.body(d.id);
    far += Math.min(...m.world.arena.pockets.map((p) => Math.hypot(p.x - b.x, p.y - b.y)));
  }
  return m.remaining * 10000 + far;
}

interface Node { m: Match; path: Aim[]; tol: number }

export function check(level: LevelData) {
  const random = seeded(level.id * 101);
  const start = new Match(level);
  const maxShots = level.shots === 0 ? 4 : level.shots;
  let beam: Node[] = [{ m: start, path: [], tol: 99 }];
  let best: Node | null = null;
  let firstProgress = 0, tried = 0;
  for (let depth = 0; depth < maxShots && (!best || best.tol < TOLERANCE[level.difficulty]); depth++) {
    const next: Node[] = [], wins: { node: Node; from: Match; aim: Aim; got: number }[] = [];
    const perNode = Math.ceil(SAMPLES * (depth === 0 ? 2 : 1) / beam.length) + 150;
    for (const node of beam) {
      const scoring: { r: ReturnType<typeof play>; aim: Aim }[] = [];
      for (let i = 0; i < perNode; i++) {
        const aim = sample(node.m, random);
        const r = play(node.m, aim);
        tried++;
        if (depth === 0 && r.got > 0) firstProgress++;
        if (r.m.status === 'lost' && depth + 1 < maxShots) continue;
        if (r.m.status === 'won') wins.push({ node: { m: r.m, path: [...node.path, aim], tol: node.tol }, from: node.m, aim, got: r.got });
        else if (r.m.status === 'playing') scoring.push({ r, aim });
      }
      scoring.sort((a, b) => score(a.r.m) - score(b.r.m));
      for (const { r, aim } of scoring.slice(0, 40)) {
        const tol = r.got > 0 ? Math.min(node.tol, tolerance(node.m, aim, r.got)) : node.tol;
        next.push({ m: r.m, path: [...node.path, aim], tol });
      }
    }
    // Keep the most forgiving of up to 60 winning shots.
    for (const w of wins.slice(0, 60)) {
      const tol = Math.min(w.node.tol, tolerance(w.from, w.aim, w.got));
      if (!best || tol > best.tol) best = { ...w.node, tol };
    }
    // Best positions first; among equals, the ones reached more forgivingly.
    next.sort((a, b) => a.m.remaining - b.m.remaining || b.tol - a.tol || score(a.m) - score(b.m));
    beam = next.slice(0, BEAM);
    if (!beam.length) break;
  }
  const need = TOLERANCE[level.difficulty];
  const firstRate = firstProgress / (SAMPLES * 2 + 150);
  const tol = best?.tol ?? 0;
  // 0 = trivial, 100 = very hard: rare lucky shots and little room for error.
  const difficulty = best
    ? Math.round(Math.min(100, (1 - Math.min(1, firstRate * 8)) * 50 + (1 - Math.min(1, tol / 6)) * 30 + (best.path.length - 1) * 10))
    : 100;
  return {
    id: level.id, title: level.title, planned: level.difficulty, winnable: !!best, shots: level.shots,
    used: best?.path.length ?? 0, firstRate, tol, need, tried, difficulty, pass: !!best && tol >= need && difficulty >= BANDS[level.difficulty][0] && difficulty <= BANDS[level.difficulty][1],
    solution: best?.path.map((a) => ({ x: +a.x.toFixed(1), angle: +a.angle.toFixed(2), power: +a.power.toFixed(1), pullX: toShot(a).pullX, pullY: toShot(a).pullY })) ?? [],
  };
}

