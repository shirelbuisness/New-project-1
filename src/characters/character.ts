// The living side of a disc: its mood, how scared it is, where it looks, and
// its squash and stretch. Knows nothing about drawing or physics.
export type Mood =
  | 'calm' | 'suspicious' | 'scared' | 'falling' | 'laughing' | 'hit' | 'relieved'
  | 'sleeping' | 'happy' | 'sad' | 'angry';

export interface Look { x: number; y: number }

const approach = (from: number, to: number, rate: number, dt: number): number =>
  from + (to - from) * (1 - Math.exp(-rate * dt));

export class Character {
  mood: Mood = 'calm';
  /** 0 = relaxed, 1 = screaming. Follows the pull smoothly. */
  fear = 0;
  /** 0 = no doubt, 1 = full side-eye. */
  suspicion = 0;
  look: Look = { x: 0, y: 0 };
  blink = 0;
  /** Squash amount and the direction of the hit. */
  squash = 0;
  squashDir: Look = { x: 1, y: 0 };
  time = Math.random() * 10;
  /** Seconds the current short mood still lasts. */
  private moodLeft = 0;
  private restMood: Mood = 'calm';
  private nextBlink = 1 + Math.random() * 3;
  private wander: Look = { x: 0, y: 0 };
  private nextWander = 0;
  private squashSpeed = 0;

  /** Shows a mood for a short time, then goes back to resting. */
  react(mood: Mood, seconds: number): void {
    this.mood = mood;
    this.moodLeft = seconds;
  }

  rest(mood: Mood): void {
    this.restMood = mood;
    if (this.moodLeft <= 0) this.mood = mood;
  }

  bump(dirX: number, dirY: number, strength: number): void {
    this.squashDir = { x: dirX, y: dirY };
    this.squash = Math.min(0.42, Math.max(this.squash, strength));
    this.squashSpeed = 0;
  }

  /**
   * @param pull   how far the striker is pulled, 0 to 1 (0 = not aiming)
   * @param aimed  the aim line points at this disc
   * @param watch  direction towards the striker, length up to 1
   */
  update(dt: number, pull: number, aimed: boolean, watch: Look, aiming: boolean): void {
    this.time += dt;
    if (this.moodLeft > 0) {
      this.moodLeft -= dt;
      if (this.moodLeft <= 0) this.mood = this.restMood;
    }
    // Aiming wins over every short mood except falling.
    const busy = this.mood === 'falling' || this.restMood === 'sleeping';
    if (aiming && !busy) {
      this.mood = aimed ? 'scared' : 'suspicious';
      this.moodLeft = 0.12;
    }
    // The heart of the game: fear starts at a third and climbs with the pull.
    // The curve is steeper near full pull, where the scream begins.
    const wantFear = aiming && !busy ? (aimed ? 0.3 + 0.7 * pull ** 1.15 : 0.22 * pull) : 0;
    this.fear = approach(this.fear, wantFear, wantFear > this.fear ? 14 : 6, dt);
    this.suspicion = approach(this.suspicion, aiming && !aimed && !busy ? 0.45 + 0.55 * pull : 0, 10, dt);

    this.nextBlink -= dt;
    if (this.nextBlink < 0) {
      this.blink = 1;
      this.nextBlink = 1.6 + Math.random() * 3.6;
    }
    this.blink = Math.max(0, this.blink - dt * 7);

    this.nextWander -= dt;
    if (this.nextWander < 0) {
      this.nextWander = 0.8 + Math.random() * 2.4;
      this.wander = Math.random() < 0.55
        ? { x: watch.x, y: watch.y }
        : { x: Math.random() * 1.6 - 0.8, y: Math.random() * 1.2 - 0.5 };
    }
    const target = aiming ? watch : this.wander;
    this.look = {
      x: approach(this.look.x, target.x, 12, dt),
      y: approach(this.look.y, target.y, 12, dt),
    };
    // Squash is a little spring that wobbles back to round.
    this.squashSpeed += (-this.squash * 420 - this.squashSpeed * 16) * dt;
    this.squash += this.squashSpeed * dt;
  }
}
