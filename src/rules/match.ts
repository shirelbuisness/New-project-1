// One attempt at one level: discs, shots, winning, losing and stars.
// The game screen and the level checker both use this class, so what the
// checker proves is exactly what the player gets.
import {
  BABY_MASS, BABY_R, DISC_MASS, DISC_R, KING_MASS, KING_R, STRIKER_MASS, STRIKER_R, SUPER_STRIKER_MASS,
} from '../physics/constants.ts';
import {
  cloneBodies, isFree, launchVelocity, step, type Body, type PhysicsEvent, type World,
} from '../physics/world.ts';
import { BOARDS, buildArena, type BoardDef } from '../levels/boards.ts';
import type { DiscData, LevelData } from '../levels/types.ts';

export const STRIKER_ID = 0;

export interface DiscInfo extends DiscData {
  id: number;
  /** How many more times it must be pocketed. */
  lives: number;
}

export interface Shot { x: number; pullX: number; pullY: number }
export type MatchStatus = 'playing' | 'won' | 'lost';

export interface ShotResult {
  pocketed: number[];
  strikerFell: boolean;
  returnedKings: number[];
  /** The striker fell and was punished. */
  fouled: boolean;
}

export class Match {
  readonly level: LevelData;
  readonly board: BoardDef;
  world: World;
  discs: DiscInfo[];
  shotsUsed = 0;
  fouls = 0;
  status: MatchStatus = 'playing';
  shooting = false;
  /** Target discs in the order they fell for good. */
  fallen: number[] = [];
  strikerX: number;
  private shotPocketed: number[] = [];

  constructor(level: LevelData, options: { superStriker?: boolean } = {}) {
    this.level = level;
    this.board = BOARDS[level.board];
    this.strikerX = (this.board.baseline.x1 + this.board.baseline.x2) / 2;
    this.discs = level.discs.map((d, i) => ({ ...d, id: i + 1, lives: d.king ? 2 : 1 }));
    const bodies: Body[] = [{
      id: STRIKER_ID, x: this.strikerX, y: this.board.baseline.y, vx: 0, vy: 0, r: STRIKER_R,
      mass: options.superStriker ? SUPER_STRIKER_MASS : STRIKER_MASS, active: true, asleep: false,
    }];
    for (const d of this.discs) {
      bodies.push({
        id: d.id, x: d.x, y: d.y, vx: 0, vy: 0,
        r: d.king ? KING_R : d.baby ? BABY_R : DISC_R,
        mass: d.king ? KING_MASS : d.baby ? BABY_MASS : DISC_MASS,
        active: true, asleep: !!d.sleeping,
      });
    }
    this.world = { arena: buildArena(level), bodies, steps: 0, moving: false };
    this.placeStriker(this.strikerX);
  }

  clone(): Match {
    const m: Match = Object.create(Match.prototype);
    Object.assign(m, this);
    m.world = { ...this.world, bodies: cloneBodies(this.world.bodies) };
    m.discs = this.discs.map((d) => ({ ...d }));
    m.fallen = [...this.fallen];
    m.shotPocketed = [...this.shotPocketed];
    return m;
  }

  get striker(): Body { return this.world.bodies[STRIKER_ID]; }
  body(id: number): Body { return this.world.bodies[id]; }
  get targets(): DiscInfo[] { return this.discs.filter((d) => !d.baby); }
  /** Pocketings still needed (a king counts twice). */
  get remaining(): number { return this.targets.reduce((n, d) => n + d.lives, 0); }
  get shotsLeft(): number { return this.level.shots === 0 ? Infinity : this.level.shots - this.shotsUsed; }

  /** Moves the striker along the baseline to the nearest free spot. */
  placeStriker(x: number): void {
    const { y, x1, x2 } = this.board.baseline;
    const want = Math.max(x1, Math.min(x2, x));
    const s = this.striker;
    s.active = true; s.vx = 0; s.vy = 0; s.y = y;
    for (let off = 0; off <= x2 - x1; off += 2) {
      for (const cand of off === 0 ? [want] : [want + off, want - off]) {
        if (cand < x1 || cand > x2) continue;
        if (isFree(this.world.arena, this.world.bodies, cand, y, s.r, STRIKER_ID)) {
          s.x = this.strikerX = cand;
          return;
        }
      }
    }
    // The whole baseline is covered by discs (very rare): start anyway.
    s.x = this.strikerX = want;
  }

  /** Starts a shot. Returns false if the pull was too short (cancelled). */
  shoot(shot: Shot): boolean {
    if (this.shooting || this.status !== 'playing') return false;
    const v = launchVelocity(shot.pullX, shot.pullY);
    if (!v) return false;
    this.placeStriker(shot.x);
    this.striker.vx = v.x;
    this.striker.vy = v.y;
    this.world.steps = 0;
    this.world.moving = true;
    this.shooting = true;
    this.shotsUsed++;
    this.shotPocketed = [];
    return true;
  }

  /** One physics step. Returns the shot result when everything has stopped. */
  step(events: PhysicsEvent[]): ShotResult | null {
    if (!this.shooting) return null;
    const from = events.length;
    step(this.world, events);
    for (let i = from; i < events.length; i++) {
      const e = events[i];
      if (e.type === 'pocket' && e.id !== STRIKER_ID) this.onPocket(e.id);
    }
    return this.world.moving ? null : this.endShot();
  }

  private onPocket(id: number): void {
    const d = this.discs[id - 1];
    this.shotPocketed.push(id);
    if (d.baby) { this.status = 'lost'; return; }
    d.lives--;
    if (d.lives === 0) this.fallen.push(id);
  }

  private endShot(): ShotResult {
    this.shooting = false;
    const strikerFell = !this.striker.active;
    const returnedKings: number[] = [];
    // A foul, as in real carrom: the striker fell, so one disc comes back and a shot is lost.
    let fouled = false;
    if (strikerFell && this.status === 'playing' && this.level.shots > 0 && this.remaining > 0) {
      fouled = true;
      this.fouls++;
      this.shotsUsed++;
      const id = this.fallen.pop();
      if (id !== undefined) {
        const d = this.discs[id - 1];
        d.lives = 1;
        this.putBack(this.body(id), d.x, d.y);
        returnedKings.push(id);
      }
    }
    // The king climbs back out once, to the spot where he started.
    for (const d of this.discs) {
      const b = this.body(d.id);
      if (!b.active && d.king && d.lives > 0) {
        this.putBack(b, d.x, d.y);
        returnedKings.push(d.id);
      }
    }
    if (this.status === 'playing') {
      if (this.remaining === 0) this.status = 'won';
      else if (this.shotsLeft <= 0) this.status = 'lost';
    }
    this.placeStriker(this.strikerX);
    return { pocketed: this.shotPocketed, strikerFell, returnedKings, fouled };
  }

  /** Duel only: brings a pocketed disc back to its starting place. */
  returnDisc(id: number): void {
    const d = this.discs[id - 1];
    this.putBack(this.body(id), d.x, d.y);
    d.lives = 1;
    this.fallen = this.fallen.filter((f) => f !== id);
    this.status = 'playing';
    this.placeStriker(this.strikerX);
  }

  private putBack(b: Body, x: number, y: number): void {
    const spot = nearestFree(this.world, b, x, y);
    b.x = spot.x; b.y = spot.y;
    b.vx = 0; b.vy = 0;
    b.active = true;
    b.asleep = false;
  }

  /** The shy disc hops sideways, away from the aim line. */
  hopAway(id: number, dirX: number, dirY: number): boolean {
    const b = this.body(id);
    const s = this.striker;
    const side = (b.x - s.x) * -dirY + (b.y - s.y) * dirX >= 0 ? 1 : -1;
    for (const sign of [side, -side]) {
      const x = b.x + -dirY * sign * 26, y = b.y + dirX * sign * 26;
      if (isFree(this.world.arena, this.world.bodies, x, y, b.r, id)) {
        b.x = x; b.y = y;
        return true;
      }
    }
    return false;
  }

  /** Runs a whole shot without graphics. */
  playShot(shot: Shot, events: PhysicsEvent[] = []): ShotResult | null {
    if (!this.shoot(shot)) return null;
    for (;;) {
      const r = this.step(events);
      if (r) return r;
    }
  }

  get queenLast(): boolean {
    const last = this.fallen[this.fallen.length - 1];
    return last !== undefined && this.discs[last - 1].type === 'queen';
  }

  /** Stars that would be given for winning right now (0 if not won). */
  get stars(): number { return this.status === 'won' ? this.starsFor(this.shotsUsed, this.queenLast) : 0; }

  private starsFor(used: number, queenLast: boolean): number {
    const { shots, starShots } = this.level;
    if (shots === 0) {
      const [three, two] = starShots ?? [1, 2];
      return used <= three ? 3 : used <= two ? 2 : 1;
    }
    const hasQueen = this.discs.some((d) => d.type === 'queen' && !d.baby);
    const spare = shots - used;
    // One star for winning, one for a shot to spare, one for the queen last (or no fouls).
    return 1 + (spare >= 1 ? 1 : 0) + ((hasQueen ? queenLast : this.fouls === 0) ? 1 : 0);
  }

  /** The best star count still possible: shown at the bottom during play. */
  get starsPossible(): number {
    if (this.status === 'won') return this.stars;
    if (this.status === 'lost') return 0;
    const queenGone = this.discs.some((d) => d.type === 'queen' && d.lives === 0);
    return this.starsFor(this.shotsUsed + (this.shooting ? 0 : 1), !queenGone);
  }
}

/** Closest free place to (x, y), searched in growing square rings. */
export function nearestFree(world: World, b: Body, x: number, y: number): { x: number; y: number } {
  for (let ring = 0; ring < 40; ring++) {
    for (let i = -ring; i <= ring; i++) {
      for (let j = -ring; j <= ring; j++) {
        if (Math.max(Math.abs(i), Math.abs(j)) !== ring) continue;
        const px = x + i * 6, py = y + j * 6;
        if (isFree(world.arena, world.bodies, px, py, b.r, b.id)) return { x: px, y: py };
      }
    }
  }
  return { x, y };
}
