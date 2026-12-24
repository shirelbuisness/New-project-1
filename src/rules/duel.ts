// Two players, one phone. White against black, taking turns.
import type { Match, ShotResult } from './match.ts';

export type Side = 'white' | 'black';
const other = (s: Side): Side => (s === 'white' ? 'black' : 'white');

export class Duel {
  turn: Side = 'white';
  points: Record<Side, number> = { white: 0, black: 0 };
  queenOwner: Side | null = null;
  winner: Side | 'tie' | null = null;
  /** What just happened, shown for the players. */
  message = '';

  private readonly match: Match;

  constructor(match: Match) { this.match = match; }

  get line(): string { return this.winner ? 'Game over!' : `${this.turn === 'white' ? 'White' : 'Black'} plays`; }

  /** Applies the duel rules after everything has stopped. */
  afterShot(result: ShotResult): void {
    const me = this.turn;
    let again = false;
    let queenFell = false;
    this.message = '';
    // Go through the discs in the order they fell.
    for (const id of result.pocketed) {
      const type = this.match.discs[id - 1].type;
      if (type === 'queen') {
        if (this.points[me] > 0) { this.queenOwner = me; queenFell = true; }
        else { this.match.returnDisc(id); this.message = 'Queen comes back: pocket your own first'; }
      } else {
        this.points[type]++;
        if (type === me) again = true;
      }
    }
    if (queenFell) this.message = 'Got the queen!';
    if (result.strikerFell) {
      again = false;
      this.message = 'Striker fell!';
      if (this.points[me] > 0) {
        const mine = [...this.match.fallen].reverse().find((id) => this.match.discs[id - 1].type === me);
        if (mine !== undefined) {
          this.match.returnDisc(mine);
          this.points[me]--;
          this.message = 'Striker fell: one disc comes back';
        }
      }
    }
    if (this.match.remaining === 0) {
      const w = this.total('white'), b = this.total('black');
      this.winner = w > b ? 'white' : b > w ? 'black' : 'tie';
      return;
    }
    if (!again) this.turn = other(me);
  }

  /** Discs plus one point for the queen. */
  total(side: Side): number { return this.points[side] + (this.queenOwner === side ? 1 : 0); }
}
