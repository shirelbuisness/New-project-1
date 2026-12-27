// A trick shot is a disc that went in the clever way. It only changes what the
// player sees and collects, never the physics.
import type { PhysicsEvent } from '../physics/world.ts';
import { STRIKER_ID } from './match.ts';

export type Trick = 'bumper' | 'bank' | 'combo';

/** A wall touch softer than this is a brush, not a bank shot. */
const BANK_SPEED = 120;
export const TRICKS_PER_HINT = 5;
export const TRICK_WORDS: Record<Trick, string> = { bumper: 'BOING SHOT!', bank: 'BANK SHOT!', combo: 'CHAIN SHOT!' };

/** How disc `id` got into the pocket, judged from the shot's events up to now. */
export function trickOf(events: PhysicsEvent[], id: number): Trick | null {
  let bumper = false, bank = false, byStriker = false, byDisc = false;
  for (const e of events) {
    if (e.type === 'pocket' && e.id === id) break;
    if (e.type === 'bumper' && e.id === id) bumper = true;
    else if (e.type === 'wall' && e.id === id && e.speed > BANK_SPEED) bank = true;
    else if (e.type === 'hit' && (e.a === id || e.b === id)) {
      if (e.a === STRIKER_ID || e.b === STRIKER_ID) byStriker = true;
      else byDisc = true;
    }
  }
  return bumper ? 'bumper' : bank ? 'bank' : byDisc && !byStriker ? 'combo' : null;
}
