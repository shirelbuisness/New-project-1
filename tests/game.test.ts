import { expect, test } from 'vitest';
import type { LevelData } from '../src/levels/types.ts';
import { Match } from '../src/rules/match.ts';
import { decodeLink, encodeLink, type GameLink } from '../src/sharing/links.ts';

const level = (over: Partial<LevelData> = {}): LevelData => ({
  id: 1, title: 't', board: 'square', shots: 3, difficulty: 'easy', discs: [{ type: 'white', x: 300, y: 104 }], ...over,
});
// Pull straight away from the target.
const toward = (m: Match, x: number, y: number, power = 80) => {
  const dx = x - m.striker.x, dy = y - m.striker.y, len = Math.hypot(dx, dy);
  return { x: m.striker.x, pullX: (-dx / len) * power, pullY: (-dy / len) * power };
};

test('the same shot gives exactly the same result', () => {
  const run = () => {
    const m = new Match(level({ discs: [{ type: 'white', x: 180, y: 200 }, { type: 'black', x: 190, y: 160 }] }));
    m.playShot({ x: 180, pullX: 7, pullY: 118 });
    return m.world.bodies.map((b) => [b.x, b.y]);
  };
  expect(run()).toEqual(run());
});

test('pocketing every disc wins, with 3 stars for two shots to spare', () => {
  const m = new Match(level());
  m.playShot(toward(m, 300, 104));
  expect(m.status).toBe('won');
  expect(m.stars).toBe(3);
});

test('running out of shots loses', () => {
  const m = new Match(level({ shots: 1 }));
  m.playShot({ x: 180, pullX: -100, pullY: 20 });
  expect(m.status).toBe('lost');
  expect(m.stars).toBe(0);
});

test('a short pull cancels and uses no shot', () => {
  const m = new Match(level());
  expect(m.shoot({ x: 180, pullX: 3, pullY: 5 })).toBe(false);
  expect(m.shotsUsed).toBe(0);
});

test('striker falling in the same shot as the last disc still wins', () => {
  // Disc and striker both on the line into the corner: a full power shot sends both in.
  const m = new Match(level({ discs: [{ type: 'white', x: 310, y: 80 }] }));
  m.world.bodies[0].x = 180;
  const r = m.playShot(toward(m, 330, 30, 120))!;
  expect(r.pocketed).toContain(1);
  expect(m.status).toBe('won');
});

test('a baby disc falling loses', () => {
  const m = new Match(level({ discs: [{ type: 'white', x: 300, y: 104, baby: true }, { type: 'white', x: 60, y: 200 }] }));
  m.playShot(toward(m, 300, 104));
  expect(m.status).toBe('lost');
});

test('links round-trip and hold only play, names and score', () => {
  const link: GameLink = { kind: 'revenge', play: { type: 'level', id: 4 }, names: 77, score: 2 };
  const url = encodeLink('https://x.test/', link);
  expect(url).toBe('https://x.test/?l=4&n=77&s=2');
  expect(decodeLink(new URL(url).search, 8)).toEqual(link);
});

test('broken or out of range links are ignored', () => {
  for (const q of ['', '?l=99&n=1', '?l=2', '?l=2&n=-1', '?l=abc&n=1', '?n=5']) expect(decodeLink(q, 8)).toBeNull();
});

test('a foul brings a pocketed disc back and costs a shot', () => {
  // The first disc is already down; then the striker dives into a corner.
  const m = new Match(level({ shots: 3, discs: [{ type: 'white', x: 300, y: 104 }, { type: 'black', x: 80, y: 200 }] }));
  m.discs[0].lives = 0;
  m.fallen.push(1);
  m.body(1).active = false;
  m.placeStriker(252);
  const r = m.playShot(toward(m, 344, 456, 120))!;
  expect(r.strikerFell).toBe(true);
  expect(m.remaining).toBe(2);
  expect(m.body(1).active).toBe(true);
  expect(m.shotsUsed).toBe(2);
});
