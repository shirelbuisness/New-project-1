// What happens on levels 21 to 60 (eight worlds of five) and on daily boards.
import type { Disc, Plan } from './layout.ts';
import type { BoardName } from '../src/levels/types.ts';

const w: Disc = { type: 'white' }, b: Disc = { type: 'black' }, q: Disc = { type: 'queen' };
const king: Disc = { type: 'black', king: true }, baby: Disc = { type: 'white', baby: true };
const nap: Disc = { type: 'white', sleeping: true }, shy: Disc = { type: 'black', shy: true };

type Slot = Omit<Plan, 'board' | 'difficulty'>;
const world = (board: BoardName, slots: Slot[]): Plan[] =>
  slots.map((s, i) => ({ ...s, board, difficulty: (['easy', 'medium', 'easy', 'medium', 'hard'] as const)[i] }));

export const PLANS: Plan[] = [
  ...world('square', [
    { title: 'Boing', hint: 'Bumpers bounce hard!', discs: [w, b], bumpers: 1 },
    { title: 'Ping pong', discs: [w, b, w], bumpers: 2 },
    { title: 'Washing day', discs: [w, b], bumpers: 2 },
    { title: 'Water tank', discs: [b, w, b], bumpers: 2, crates: 1 },
    { title: 'Rooftop King', hint: 'The King is back', discs: [king, w], bumpers: 2 },
  ]),
  ...world('octagon', [
    { title: 'Warm up', discs: [w, b], bumpers: 1 },
    { title: 'Little fielder', hint: 'The baby stays!', discs: [w, b, baby], bumpers: 1 },
    { title: 'Easy catch', discs: [w, w, b] },
    { title: 'Googly', discs: [b, w, baby], bumpers: 2 },
    { title: 'Final over', discs: [q, b, b, w], bumpers: 2 },
  ]),
  ...world('hexagon', [
    { title: 'Dodgems', discs: [shy, w], bumpers: 2 },
    { title: 'Pinball', discs: [w, b, w], bumpers: 3 },
    { title: 'Candy floss', discs: [w, b, b] },
    { title: 'Hall of mirrors', discs: [shy, w, b], bumpers: 2, crates: 1 },
    { title: 'Ring master', discs: [king, shy, w], bumpers: 2 },
  ]),
  ...world('hourglass', [
    { title: 'Platform one', discs: [w, b], crates: 1 },
    { title: 'Luggage', discs: [b, w, b], crates: 2 },
    { title: 'Whistle', discs: [w, b], bumpers: 1 },
    { title: 'Last coach', discs: [w, b, w], crates: 1, bumpers: 1 },
    { title: 'Express', discs: [q, king, w], crates: 1 },
  ]),
  ...world('square', [
    { title: 'Cardamom', discs: [nap, b], puddles: 1 },
    { title: 'Chilli', discs: [nap, b, w], puddles: 2 },
    { title: 'Ginger tea', discs: [w, b, w], puddles: 1 },
    { title: 'Siesta', discs: [nap, nap, b], puddles: 1, bumpers: 1 },
    { title: 'Spice lord', discs: [{ ...king, sleeping: true }, w, b], puddles: 2, crates: 1 },
  ]),
  ...world('octagon', [
    { title: 'Diyas', discs: [w, b], five: true, bumpers: 1 },
    { title: 'Sparklers', discs: [w, b, w], five: true, bumpers: 2 },
    { title: 'Sweet box', discs: [w, b, b], five: true },
    { title: 'Late night', discs: [nap, b, w], five: true, bumpers: 2 },
    { title: 'Fireworks', discs: [q, b, w, b], five: true, bumpers: 3 },
  ]),
  ...world('hexagon', [
    { title: 'Fresh air', discs: [w, b], puddles: 1 },
    { title: 'Pine trail', discs: [w, baby, b], puddles: 2 },
    { title: 'Toy train', discs: [b, w, b], bumpers: 1 },
    { title: 'Fog', discs: [w, b, baby], puddles: 1, crates: 1 },
    { title: 'Summit', discs: [q, king, baby], puddles: 2, bumpers: 1 },
  ]),
  ...world('square', [
    { title: 'Palace gate', discs: [q, w], bumpers: 2 },
    { title: 'Courtiers', discs: [q, b, shy], crates: 1, bumpers: 1 },
    { title: 'Tea with her', discs: [q, w, b] },
    { title: 'Royal nap', discs: [q, nap, baby], bumpers: 2 },
    { title: 'Her Majesty', hint: 'Queen last, of course', discs: [q, king, shy, b], bumpers: 2, crates: 1 },
  ]),
];

/** A light board for the daily challenge: two or three discs and one surprise. */
export function dailyPlan(rnd: () => number): Plan {
  const pick = <T>(list: T[]): T => list[Math.floor(rnd() * list.length)];
  const board = pick<BoardName>(['square', 'octagon', 'hexagon', 'hourglass']);
  const discs = pick<Disc[]>([[w, b], [w, b, w], [b, w, b], [q, b], [nap, b], [shy, w]]);
  const extra = pick<Partial<Plan>>([{}, { bumpers: 1 }, { bumpers: 2 }, { crates: 1 }, { puddles: 1 }]);
  return { title: 'Daily', board, difficulty: pick(['easy', 'medium'] as const), discs, ...extra };
}
