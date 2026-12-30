// The live game screen: touch input, the frame loop, and turning physics
// events into reactions, sounds and effects. Rules live in rules/match.ts.
import { CAST, type Moment } from './characters/cast.ts';
import { Character } from './characters/character.ts';
import { worldOf, type WorldDef } from './levels/worlds.ts';
import type { LevelData } from './levels/types.ts';
import { DT, MAX_PULL, MIN_PULL, POCKET_R, STRIKER_R } from './physics/constants.ts';
import { castAim, pullPower, type PhysicsEvent } from './physics/world.ts';
import { discColor, clearDiscSprites, drawDisc, drawShadow, THICK, type Skin } from './render/disc.ts';
import type { Gear } from './render/hats.ts';
import { Effects } from './render/effects.ts';
import type { HatName } from './render/hats.ts';
import { drawHud } from './render/hud.ts';
import { hintSearch, type Hint } from './rules/hint.ts';
import { computeLayout, type Layout } from './render/layout.ts';
import { paintScenery } from './render/scenery.ts';
import { Match, STRIKER_ID, type ShotResult } from './rules/match.ts';
import type { Duel } from './rules/duel.ts';
import { TRICK_WORDS, trickOf } from './rules/tricks.ts';
import type { Sound } from './sound/sound.ts';

const SLOW_SECONDS = 0.5;
const SLOW_SPEED = 0.22;
const SHY_SECONDS = 2;
/** Milliseconds per frame spent looking for the golden arrow. */
const HINT_BUDGET = 6;
/** How close the camera goes for the winning shot. */
const ZOOM = 0.3;

export interface StartOptions {
  level: LevelData;
  label: string;
  names: string[];
  /** Fixed short line instead of "2 more!", e.g. a score to beat. */
  intro?: string;
  /** What a friend says at this moment. */
  say(name: string, moment: Moment): string;
  /** The previous try was lost: friends encourage instead of teasing. */
  struggling?: boolean;
  superStriker?: boolean;
  hat?: HatName | null;
  /** Disc id of today's target. */
  targetId?: number | null;
  tutorial?: boolean;
  duel?: Duel | null;
  world?: WorldDef;
  /** Hearts left, or nothing to hide them. */
  hearts?: number | null;
  /** Stuck player: show the golden arrow. */
  coach?: boolean;
}

export interface GameHooks {
  onFirstShot(): void;
  onShot(): void;
  onTrick(): void;
  /** A shot came to rest. */
  onShotEnd(pocketed: boolean): void;
  /** A friend fell for good, or survived a shot that was aimed at them. */
  onRemember(name: string, what: 'fell' | 'escaped'): void;
  onWin(m: Match, lastDisc: number): void;
  onFail(m: Match, babyFell: boolean): void;
  onDuelChange(duel: Duel): void;
  onDuelEnd(duel: Duel): void;
}

type Drag =
  | { mode: 'waiting' | 'slide'; id: number; startX: number; startY: number; strikerX: number }
  | { mode: 'aim'; id: number; startX: number; startY: number; strikerX: number };

interface Falling { id: number; x: number; y: number; px: number; py: number; age: number; skin: Skin; r: number }

export class Game {
  match!: Match;
  paused = false;
  vibration = true;
  private opt!: StartOptions;
  private layout!: Layout;
  private scenery!: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly fx = new Effects();
  private chars: Character[] = [];
  /** Friends already in a pocket, glaring down from the top of the screen. */
  private glarers = new Map<number, { ch: Character; age: number }>();
  private falling: Falling[] = [];
  private drag: Drag | null = null;
  private pull = { x: 0, y: 0, len: 0 };
  private aim: { x: number; y: number; hitId: number | null } | null = null;
  private lastAimed: number | null = null;
  private aimedFor = 0;
  private shyUsed = false;
  private events: PhysicsEvent[] = [];
  private seen = 0;
  private bank = 0;
  private lastFrame = 0;
  private slowLeft = 0;
  private slowAt = -1;
  private zoom = 0;
  private zoomAt = { x: 180, y: 180 };
  private pocketsThisShot = 0;
  private willWin = false;
  private finished = false;
  private finishTimer = -1;
  private celebrate = -1;
  private snoreTimer = 1;
  private time = 0;
  private introLeft = 0;
  private everShot = false;
  private hint: { shots: number; aim: Hint | null; search: Generator<void, Hint | null> | null } | null = null;
  private shake = 0;
  private saidAim = new Set<number>();
  private aimedDisc: number | null = null;
  /** Where the last shot went, kept across retries of the same level. */
  private ghost: { level: number; x: number; y: number; toX: number; toY: number } | null = null;
  private readonly calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  private readonly canvas: HTMLCanvasElement;
  private readonly sound: Sound;
  private readonly hooks: GameHooks;

  constructor(canvas: HTMLCanvasElement, sound: Sound, hooks: GameHooks) {
    this.canvas = canvas;
    this.sound = sound;
    this.hooks = hooks;
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.listen();
    window.addEventListener('resize', () => this.resize());
  }

  start(opt: StartOptions): void {
    this.opt = opt;
    this.match = new Match(opt.level, { superStriker: opt.superStriker });
    this.chars = [STRIKER_ID, ...this.match.discs.map((d) => d.id)].map(() => new Character());
    for (const d of this.match.discs) if (d.sleeping) this.chars[d.id].rest('sleeping');
    this.fx.clear();
    this.falling = [];
    this.glarers.clear();
    this.drag = null;
    this.aim = null;
    this.events = [];
    this.seen = 0;
    this.slowLeft = 0;
    this.zoom = 0;
    this.shyUsed = false;
    this.finished = false;
    this.finishTimer = -1;
    this.celebrate = -1;
    this.everShot = false;
    this.hint = null;
    this.introLeft = opt.intro ? 6 : 0;
    // On the last heart everyone has a good laugh at you first.
    if (opt.hearts === 1) window.setTimeout(() => { for (const d of this.match.discs) this.chars[d.id].react('laughing', 1.8); }, 300);
    this.shake = 0;
    this.saidAim.clear();
    this.aimedDisc = null;
    if (this.ghost?.level !== opt.level.id) this.ghost = null;
    this.endPull();
    this.resize();
    this.speak(this.randomNamed(), opt.struggling ? 'cheer' : 'hello');
  }

  private speak(id: number, moment: Moment): void {
    const name = id ? this.opt.names[id - 1] : undefined;
    if (!name) return;
    const b = this.match.body(id);
    this.fx.bubble(this.opt.say(name, moment), b.x, b.y - 16);
  }

  private randomNamed(): number {
    const up = this.match.discs.filter((d) => this.opt.names[d.id - 1] && this.match.body(d.id).active);
    return up.length ? up[Math.floor(Math.random() * up.length)].id : 0;
  }

  /** The player asked for the gold arrow. False when it is already shown. */
  showHint(): boolean {
    if (this.opt.coach || this.finished || this.match.status !== 'playing') return false;
    this.opt.coach = true;
    return true;
  }

  /** A level that has just ended counts at once, before anyone can walk away from it. */
  settle(): void {
    if (!this.finished || this.finishTimer <= 0) return;
    this.finishTimer = -1;
    this.finish();
  }

  setDuel(duel: Duel): void { this.opt.duel = duel; }
  setHat(hat: HatName | null): void { this.opt.hat = hat; }
  pause(): void {
    this.paused = true;
    this.drag = null;
    this.endPull();
  }

  // Turns the game loop on. Called once.
  run(): void {
    const frame = (now: number): void => {
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000 || 0);
      this.lastFrame = now;
      if (!this.paused && this.match) {
        this.update(dt);
        this.draw();
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  resize(): void {
    if (!this.match) return;
    this.layout = computeLayout(window.innerWidth, window.innerHeight, window.devicePixelRatio);
    const { w, h, dpr } = this.layout;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    clearDiscSprites();
    const sky = (this.opt.world ?? worldOf(this.opt.level.id)).sky;
    this.scenery = paintScenery(this.layout, this.match.world.arena, this.match.board, sky);
  }

  /** Screen position of a board point, for tests and the share picture. */
  toScreen(x: number, y: number): { x: number; y: number } {
    return { x: this.layout.boardX + x * this.layout.unit, y: this.layout.boardY + y * this.layout.unit };
  }

  // ---------- Touch ----------

  private listen(): void {
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => {
      this.sound.unlock();
      if (this.drag || !this.canAim() || !e.isPrimary) return;
      const p = this.toBoard(e);
      // Only the lower part of the board (and below it) controls the striker.
      if (p.y < this.match.board.baseline.y - 60) return;
      c.setPointerCapture(e.pointerId);
      this.drag = { mode: 'waiting', id: e.pointerId, startX: p.x, startY: p.y, strikerX: this.match.striker.x };
    });
    c.addEventListener('pointermove', (e) => { if (this.drag?.id === e.pointerId) this.moveDrag(this.toBoard(e)); });
    c.addEventListener('pointerup', (e) => {
      if (this.drag?.id !== e.pointerId) return;
      this.moveDrag(this.toBoard(e));
      this.release();
    });
    c.addEventListener('pointercancel', (e) => {
      if (this.drag?.id !== e.pointerId) return;
      this.drag = null;
      this.endPull();
    });
    c.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private toBoard(e: PointerEvent): { x: number; y: number } {
    return { x: (e.clientX - this.layout.boardX) / this.layout.unit, y: (e.clientY - this.layout.boardY) / this.layout.unit };
  }

  private canAim(): boolean {
    return !this.paused && !this.finished && !this.match.shooting && this.match.status === 'playing';
  }

  private moveDrag(p: { x: number; y: number }): void {
    const d = this.drag;
    if (!d) return;
    const dx = p.x - d.startX, dy = p.y - d.startY;
    if (d.mode !== 'aim') {
      // Sideways slides, down aims. Once aiming starts, the striker is locked
      // in place, so the two gestures cannot mix.
      const down = dy > 14;
      if (d.mode === 'waiting' && !down && Math.abs(dx) > 7 && Math.abs(dx) > dy) d.mode = 'slide';
      if (d.mode === 'slide') {
        this.match.placeStriker(d.strikerX + dx);
        if (dy > 26) this.startAim(d, p);
      } else if (down) {
        this.startAim(d, p);
      }
      if (d.mode !== ('aim' as string)) return;
    }
    const x = p.x - d.startX, y = p.y - d.startY;
    const len = Math.sqrt(x * x + y * y);
    const k = len > MAX_PULL ? MAX_PULL / len : 1;
    this.pull = { x: x * k, y: y * k, len: Math.min(len, MAX_PULL) };
    if (this.pull.len >= MIN_PULL) this.updateAim();
    else this.aim = null;
  }

  private startAim(d: Drag, p: { x: number; y: number }): void {
    // After a slide, the pull starts from where the finger is now.
    if (d.mode === 'slide') { d.startX = p.x; d.startY = p.y - MIN_PULL; }
    d.mode = 'aim';
    this.sound.hm(this.pitch(this.randomDisc()));
  }

  private updateAim(): void {
    const s = this.match.striker, { x, y, len } = this.pull;
    this.aim = castAim(this.match.world.arena, this.match.world.bodies, s.x, s.y, s.r, -x / len, -y / len, STRIKER_ID);
  }

  private release(): void {
    const d = this.drag;
    this.drag = null;
    const pull = { ...this.pull };
    this.endPull();
    if (d?.mode !== 'aim' || !this.canAim()) return;
    this.shoot(pull.x, pull.y);
  }

  shoot(pullX: number, pullY: number): void {
    const shot = { x: this.match.striker.x, pullX, pullY };
    const len = Math.sqrt(pullX * pullX + pullY * pullY);
    if (len < MIN_PULL) return;
    const s = this.match.striker;
    const path = castAim(this.match.world.arena, this.match.world.bodies, s.x, s.y, s.r, -pullX / len, -pullY / len, STRIKER_ID);
    const ghost = { level: this.opt.level.id, x: s.x, y: s.y, toX: path.x, toY: path.y };
    // Look ahead: play the same shot on a copy, so the game knows in advance
    // when to go into slow motion. Physics is exact, so the copy is never wrong.
    const future = this.match.clone();
    const ev: PhysicsEvent[] = [];
    if (!future.playShot(shot, ev) || !this.match.shoot(shot)) return;
    this.ghost = ghost;
    this.aimedDisc = path.hitId;
    this.willWin = !this.opt.duel && future.status === 'won';
    const falls = ev.filter((e) => e.type === 'pocket' && e.id !== STRIKER_ID);
    this.slowAt = this.willWin ? Math.max(0, falls[falls.length - 1].t - SLOW_SECONDS * SLOW_SPEED * 0.75) : -1;
    const last = falls[falls.length - 1];
    if (this.willWin && last.type === 'pocket') this.zoomAt = this.match.world.arena.pockets[last.pocket];
    this.events = [];
    this.seen = 0;
    this.bank = 0;
    this.pocketsThisShot = 0;
    this.shyUsed = false;
    const power = pullPower(Math.sqrt(pullX * pullX + pullY * pullY));
    this.sound.launch(power);
    this.chars[STRIKER_ID].bump(pullX, pullY, 0.15 + 0.25 * power);
    this.introLeft = 0;
    this.hooks.onShot();
    if (!this.everShot) { this.everShot = true; this.hooks.onFirstShot(); }
  }

  private endPull(): void {
    this.pull = { x: 0, y: 0, len: 0 };
    this.aim = null;
    this.lastAimed = null;
    this.aimedFor = 0;
    this.sound.squeal(0);
  }

  // ---------- Every frame ----------

  private update(dt: number): void {
    this.time += dt;
    this.introLeft -= dt;
    const m = this.match;
    let speed = 1;
    if (m.shooting && this.slowAt >= 0 && m.world.steps * DT >= this.slowAt) {
      this.slowAt = -1;
      this.slowLeft = SLOW_SECONDS;
    }
    if (this.slowLeft > 0) { this.slowLeft -= dt; speed = SLOW_SPEED; }
    if (m.shooting) {
      this.bank += dt * speed;
      while (this.bank >= DT && m.shooting) {
        this.bank -= DT;
        const result = m.step(this.events);
        this.handleEvents();
        if (result) this.shotEnded(result);
        // Enter slow motion exactly on time, even on a slow frame.
        if (this.slowAt >= 0 && m.world.steps * DT >= this.slowAt) break;
      }
      this.trails();
    }
    // Lean in on the winning pocket, then back out for the party.
    const near = this.slowLeft > 0 && !this.calm ? 1 : 0;
    this.zoom += (near - this.zoom) * Math.min(1, dt * 8);
    this.updateAiming(dt);
    this.updateCharacters(dt);
    this.updateGlarers(dt);
    this.fx.update(dt * (speed < 1 ? 0.5 : 1));
    this.shake = Math.max(0, this.shake - dt * 30);
    for (const f of this.falling) f.age += dt;
    this.falling = this.falling.filter((f) => f.age < 0.85);
    if (this.celebrate >= 0) this.celebrate += dt;
    if (this.finishTimer > 0) {
      this.finishTimer -= dt;
      if (this.finishTimer <= 0) this.finish();
    }
  }

  private updateAiming(dt: number): void {
    if (this.drag?.mode !== 'aim' || !this.aim) {
      this.sound.squeal(0);
      this.lastAimed = null;
      this.aimedFor = 0;
      return;
    }
    const id = this.aim.hitId;
    const awake = id !== null && !this.match.body(id).asleep;
    if (id !== this.lastAimed) {
      this.aimedFor = 0;
      if (awake) this.sound.gasp(this.pitch(id));
    }
    this.lastAimed = id;
    const power = pullPower(this.pull.len);
    this.sound.squeal(awake && power > 0.7 ? (power - 0.7) / 0.3 : 0, id ? this.pitch(id) : 1);
    if (id === null) return;
    if (this.aimedFor === 0 && awake && !this.saidAim.has(id) && this.opt.names[id - 1]) {
      this.saidAim.add(id);
      this.speak(id, 'aimed');
    }
    this.aimedFor += dt;
    if (this.match.discs[id - 1].shy && !this.shyUsed && this.aimedFor > SHY_SECONDS) {
      this.shyUsed = true;
      const { x, y, len } = this.pull;
      if (this.match.hopAway(id, -x / len, -y / len)) {
        this.sound.boing();
        this.fx.bubble('Not me!', this.match.body(id).x, this.match.body(id).y - 12);
        this.chars[id].bump(0, 1, 0.35);
        this.updateAim();
      }
    }
  }

  private updateCharacters(dt: number): void {
    const m = this.match, s = m.striker;
    const aiming = this.drag?.mode === 'aim' && this.aim !== null;
    const power = pullPower(this.pull.len);
    for (const d of m.discs) {
      const b = m.body(d.id);
      const dx = s.x - b.x, dy = s.y - b.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      this.chars[d.id].update(dt, power, this.aim?.hitId === d.id, { x: dx / dist, y: dy / dist }, aiming && b.active);
    }
    // The striker looks where it is going.
    const { x, y, len } = this.pull;
    const look = len > MIN_PULL ? { x: -x / len, y: -y / len } : { x: 0, y: -0.7 };
    this.chars[STRIKER_ID].update(dt, 0, false, look, false);
    if (aiming) this.chars[STRIKER_ID].look = look;

    this.snoreTimer -= dt;
    if (this.snoreTimer < 0) {
      this.snoreTimer = 2.6;
      const sleeper = m.world.bodies.find((b) => b.active && b.asleep);
      if (sleeper && !this.finished) {
        this.fx.zed(sleeper.x, sleeper.y);
        this.sound.snore(this.pitch(sleeper.id));
      }
    }
  }

  /** Everyone who is out for good, once they have finished dropping in. */
  private updateGlarers(dt: number): void {
    const out = this.match.fallen.filter((id) => !this.falling.some((f) => f.id === id));
    for (const id of this.glarers.keys()) if (!out.includes(id)) this.glarers.delete(id);
    for (const id of out) {
      let g = this.glarers.get(id);
      if (!g) {
        g = { ch: new Character(), age: 0 };
        g.ch.rest('angry');
        this.glarers.set(id, g);
      }
      g.age += dt;
      g.ch.update(dt, 0, false, { x: 0, y: 1 }, false);
      g.ch.look = { x: 0, y: 1 };
    }
  }

  /** A row on each side of the level number, filled from the middle outwards. */
  private drawGlarers(c: CanvasRenderingContext2D): void {
    // The party brings everybody back to the board.
    if (this.celebrate >= 0.7) return;
    const l = this.layout;
    [...this.glarers].forEach(([id, g], i) => {
      const side = i % 2 ? 1 : -1;
      const x = l.centerX + side * (96 + 40 * Math.floor(i / 2)) * l.k;
      const pop = Math.min(1, g.age / 0.25);
      const r = 17 * l.k * (pop + 0.35 * Math.sin(pop * Math.PI));
      if (r < 1) return;
      drawDisc(c, {
        gear: this.gear(id), skin: this.skin(id), x, y: l.ringY + 14 * l.k, r, ch: g.ch,
        king: this.match.discs[id - 1].king,
      }, 17 * l.k * l.dpr);
    });
  }

  private trails(): void {
    for (const b of this.match.world.bodies) {
      if (b.active && b.vx * b.vx + b.vy * b.vy > 300 * 300) this.fx.trail(b.x, b.y, b.r * 0.8, discColor(this.skin(b.id), this.gear(b.id)));
    }
  }

  // ---------- Reactions to physics ----------

  private handleEvents(): void {
    for (; this.seen < this.events.length; this.seen++) {
      const e = this.events[this.seen];
      if (e.type === 'hit') {
        const k = Math.min(1, e.speed / 700);
        this.sound.clack(k);
        if (k > 0.35) this.vibrate(12);
        if (k > 0.55) this.shake = Math.max(this.shake, 6 * k);
        const a = this.match.body(e.a), b = this.match.body(e.b);
        for (const id of [e.a, e.b]) {
          this.chars[id].bump(b.x - a.x, b.y - a.y, 0.1 + 0.32 * k);
          if (id !== STRIKER_ID && k > 0.08 && !this.match.body(id).asleep) this.chars[id].react('hit', 0.45);
        }
      } else if (e.type === 'bumper') {
        this.sound.boing();
        this.fx.burst(e.x, e.y, 10);
        this.chars[e.id]?.react('hit', 0.5);
      } else if (e.type === 'wall') {
        const k = Math.min(1, e.speed / 800);
        this.sound.thud(k);
        if (k > 0.12) this.chars[e.id].bump(e.x < 60 || e.x > 300 ? 1 : 0, e.x < 60 || e.x > 300 ? 0 : 1, 0.28 * k);
      } else if (e.type === 'wake') {
        this.chars[e.id].rest('calm');
        this.chars[e.id].react('hit', 0.9);
        this.sound.wake(this.pitch(e.id));
        this.fx.bubble('Huh?!', this.match.body(e.id).x, this.match.body(e.id).y - 12);
      } else {
        this.onPocket(e.id, e.pocket);
      }
    }
  }

  private onPocket(id: number, pocketIndex: number): void {
    const b = this.match.body(id);
    const p = this.match.world.arena.pockets[pocketIndex];
    this.falling.push({ id, x: b.x, y: b.y, px: p.x, py: p.y, age: 0, skin: this.skin(id), r: b.r });
    this.chars[id].react('falling', 1);
    this.vibrate(35);
    if (id === STRIKER_ID) {
      this.sound.thud(1);
      if (!this.willWin) this.fx.word('OOPS!', 150, 58, '#1fb5a6', 0.8);
      return;
    }
    this.sound.waaah(this.pitch(id));
    this.shake = 9;
    const name = this.opt.names[id - 1];
    if (name && this.match.discs[id - 1].lives === 0) {
      this.hooks.onRemember(name, 'fell');
      this.fx.bubble(this.opt.say(name, 'fell'), Math.max(70, Math.min(290, p.x)), p.y + 90);
    }
    if (this.match.discs[id - 1].baby) {
      this.fx.word('OH NO!', 118, 62, '#6a22c9');
      return;
    }
    this.sound.pop(this.pocketsThisShot);
    this.pocketsThisShot++;
    this.fx.burst(p.x, p.y, 20 + 8 * this.pocketsThisShot);
    const praise = ['NICE!', 'DOUBLE!', 'TRIPLE!', 'WOW!'];
    const trick = this.opt.duel ? null : trickOf(this.events, id);
    this.fx.word(trick && this.pocketsThisShot === 1 ? TRICK_WORDS[trick] : praise[Math.min(praise.length, this.pocketsThisShot) - 1]);
    if (trick) this.hooks.onTrick();
    if (this.willWin && this.match.remaining === 0) {
      this.celebrate = 0;
      this.finishTimer = 1.05;
      this.finished = true;
    }
  }

  private shotEnded(r: ShotResult): void {
    const m = this.match;
    this.bank = 0;
    for (const id of r.returnedKings) {
      this.chars[id].react('hit', 0.8);
      this.fx.bubble("I'm back!", m.body(id).x, m.body(id).y - 14);
      if (r.fouled) this.chars[id].rest('calm');
      this.sound.boing();
      this.falling = this.falling.filter((f) => f.id !== id);
    }
    if (r.fouled) { this.opt.intro = 'Foul! Shot lost'; this.introLeft = 2.5; }
    if (!this.opt.duel) this.hooks.onShotEnd(r.pocketed.length > 0 && !r.strikerFell);
    if (this.opt.duel) {
      this.opt.duel.afterShot(r);
      this.hooks.onDuelChange(this.opt.duel);
      if (this.opt.duel.winner) { this.finished = true; this.finishTimer = 0.9; this.sound.win(); return; }
    }
    const standing = m.discs.filter((d) => m.body(d.id).active && !m.body(d.id).asleep);
    if (r.pocketed.length === 0) {
      // Nobody fell: the discs laugh, for less than a second, one after another.
      const taunts = (this.opt.world ?? worldOf(this.opt.level.id)).taunts;
      standing.forEach((d, i) => {
        this.chars[d.id].react('laughing', 0.8);
        if (i < 3) this.sound.giggle(this.pitch(d.id), i * 0.09);
      });
      const loud = standing[Math.floor(Math.random() * standing.length)];
      if (loud && !this.aimedDisc) this.fx.bubble(taunts[m.shotsUsed % taunts.length], m.body(loud.id).x, m.body(loud.id).y - 12);
    }
    const aimed = this.aimedDisc;
    if (aimed && this.match.body(aimed).active && !r.pocketed.includes(aimed) && m.status === 'playing') {
      const name = this.opt.names[aimed - 1];
      if (name) {
        this.hooks.onRemember(name, 'escaped');
        this.speak(aimed, 'missed');
      }
    }
    // Stopped right next to a pocket: phew!
    for (const d of standing) {
      const b = m.body(d.id);
      const moved = this.events.some((e) => (e.type === 'hit' && (e.a === d.id || e.b === d.id)));
      const close = m.world.arena.pockets.some((p) => (p.x - b.x) ** 2 + (p.y - b.y) ** 2 < (POCKET_R + b.r) ** 2);
      if (moved && close) { this.chars[d.id].react('relieved', 1.3); this.sound.phew(this.pitch(d.id)); break; }
    }
    if (m.status === 'lost') { this.finished = true; this.finishTimer = 0.55; }
    else if (m.status === 'won' && !this.finished) { this.finished = true; this.celebrate = 0; this.finishTimer = 0.6; }
  }

  private finish(): void {
    if (this.opt.duel) { this.hooks.onDuelEnd(this.opt.duel); return; }
    const m = this.match;
    if (this.willWin || m.status === 'won') {
      // The rest of the shot (a rolling striker) cannot change anything now.
      while (m.shooting) m.step(this.events);
      this.seen = this.events.length;
      this.sound.win();
      this.vibrate([30, 40, 30, 40, 60]);
      this.hooks.onWin(m, m.fallen[m.fallen.length - 1]);
    } else {
      const baby = m.discs.some((d) => d.baby && !m.body(d.id).active);
      for (const d of m.discs) if (m.body(d.id).active) this.chars[d.id].react(baby ? 'sad' : 'laughing', baby ? 60 : 1.4);
      this.sound.lose();
      this.hooks.onFail(m, baby);
    }
  }

  private vibrate(pattern: number | number[]): void {
    if (this.vibration && 'vibrate' in navigator) navigator.vibrate(pattern);
  }

  private gear(id: number): Gear | undefined { return id === STRIKER_ID ? undefined : CAST[this.opt.names[id - 1]]?.gear; }
  private skin(id: number): Skin { return id === STRIKER_ID ? 'striker' : this.match.discs[id - 1].type; }
  private pitch(id: number): number { return [1, 0.82, 1.18, 0.94, 1.3, 1.06, 0.88, 1.24, 1.12, 0.76][id % 10]; }
  private randomDisc(): number {
    const up = this.match.discs.filter((d) => this.match.body(d.id).active);
    return up.length ? up[Math.floor(Math.random() * up.length)].id : 0;
  }

  // ---------- Drawing ----------

  private draw(): void {
    const c = this.ctx, l = this.layout, m = this.match;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(this.scenery, 0, 0);
    if (this.zoom > 0.01) {
      const k = 1 + ZOOM * this.zoom;
      const px = (l.boardX + this.zoomAt.x * l.unit) * l.dpr, py = (l.boardY + this.zoomAt.y * l.unit) * l.dpr;
      c.drawImage(this.scenery, px * (1 - k), py * (1 - k), this.scenery.width * k, this.scenery.height * k);
    }
    c.setTransform(l.dpr, 0, 0, l.dpr, 0, 0);
    c.save();
    c.translate(l.boardX, l.boardY);
    c.scale(l.unit, l.unit);
    if (this.zoom > 0.01) {
      // Scaling around the pocket itself keeps it where it is on the screen.
      const k = 1 + ZOOM * this.zoom, p = this.zoomAt;
      c.translate(p.x, p.y);
      c.scale(k, k);
      c.translate(-p.x, -p.y);
    }
    if (this.shake > 0 && !this.calm) c.translate(Math.sin(this.time * 90) * this.shake, Math.cos(this.time * 77) * this.shake);
    const ratio = l.dpr * l.unit;
    this.fx.drawUnder(c);
    if (this.ghost && !m.shooting && !this.finished) this.drawGhost(c);
    if (this.opt.coach && !m.shooting && !this.finished && m.status === 'playing') this.drawHint(c);
    if (this.aim) this.drawAim(c);
    for (const f of this.falling) this.drawFalling(c, f, ratio);

    const bodies = m.world.bodies.filter((b) => b.active);
    for (const b of bodies) drawShadow(c, b.x, b.y, b.r);
    // Farther discs first, so nearer ones overlap them.
    bodies.sort((a, b) => a.y - b.y);
    for (const b of bodies) {
      const id = b.id;
      const isTarget = this.opt.targetId === id;
      let y = b.y;
      if (isTarget && !m.shooting) {
        // Today's target cannot stand still.
        const hop = (this.time * 1.3) % 1;
        if (hop < 0.3) y -= Math.sin((hop / 0.3) * Math.PI) * 7;
        this.drawTargetMark(c, b.x, b.y, b.r);
      }
      drawDisc(c, {
        skin: this.skin(id), x: b.x, y, r: b.r, ch: this.chars[id],
        king: id > 0 && m.discs[id - 1].king, gear: this.gear(id), hat: id === STRIKER_ID ? this.opt.hat : null,
      }, b.r * ratio);
      if (id === STRIKER_ID && this.opt.superStriker) this.drawSuperGlow(c, b.x, b.y, b.r);
    }
    if (!m.shooting) for (const b of bodies) if (b.id !== STRIKER_ID) this.drawTag(c, b.id, b.x, b.y + b.r * (1 + THICK));
    if (this.celebrate >= 0) this.drawParty(c, ratio);
    this.fx.drawOver(c);
    if (this.opt.tutorial && !this.everShot && !this.drag) this.drawFinger(c);
    c.restore();
    drawHud(c, l, this.hud());
    this.drawGlarers(c);
  }

  private hud() {
    const m = this.match, duel = this.opt.duel;
    const total = m.targets.reduce((n, d) => n + (d.king ? 2 : 1), 0);
    let line = m.remaining === 1 ? 'Last one!' : `${m.remaining} more!`;
    if (this.introLeft > 0 && this.opt.intro) line = this.opt.intro;
    if (m.remaining === 0) line = 'All in!';
    if (m.status === 'lost') line = 'Almost!';
    if (duel) line = duel.line;
    return {
      label: this.opt.label, line, progress: 1 - m.remaining / total,
      stars: duel ? 0 : m.starsPossible,
      shotsLeft: m.shotsLeft, shotsTotal: m.level.shots, hideStars: !!duel, hearts: this.opt.hearts ?? null,
    };
  }

  /** Where to put the striker and which way to send it. The power is up to the player. */
  private drawHint(c: CanvasRenderingContext2D): void {
    const m = this.match;
    if (this.hint?.shots !== m.shotsUsed) this.hint = { shots: m.shotsUsed, aim: null, search: hintSearch(m.clone()) };
    // The arrow appears a moment later, and the game keeps moving meanwhile.
    for (const until = performance.now() + HINT_BUDGET; this.hint.search && performance.now() < until;) {
      const step = this.hint.search.next();
      if (step.done) { this.hint.aim = step.value; this.hint.search = null; }
    }
    const h = this.hint.aim;
    if (!h) return;
    const y = m.board.baseline.y;
    const tipX = h.x + h.dirX * 130, tipY = y + h.dirY * 130;
    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    for (const [color, width] of [['#2a0f2e', 9], ['#ffc61a', 5]] as const) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.setLineDash([10, 10]);
      c.lineDashOffset = -this.time * 40;
      c.beginPath(); c.moveTo(h.x, y); c.lineTo(tipX, tipY); c.stroke();
      c.setLineDash([]);
      c.beginPath();
      c.moveTo(tipX - h.dirX * 14 - h.dirY * 10, tipY - h.dirY * 14 + h.dirX * 10);
      c.lineTo(tipX, tipY);
      c.lineTo(tipX - h.dirX * 14 + h.dirY * 10, tipY - h.dirY * 14 - h.dirX * 10);
      c.stroke();
      c.beginPath(); c.arc(h.x, y, STRIKER_R + 4, 0, 7); c.stroke();
    }
    c.restore();
  }

  /** The previous shot, as a faint trail to learn from. */
  private drawGhost(c: CanvasRenderingContext2D): void {
    const g = this.ghost!;
    c.strokeStyle = 'rgba(90,40,130,0.34)';
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.setLineDash([2, 13]);
    c.beginPath(); c.moveTo(g.x, g.y); c.lineTo(g.toX, g.toY); c.stroke();
    c.setLineDash([5, 6]);
    c.lineWidth = 2.5;
    c.beginPath(); c.arc(g.toX, g.toY, STRIKER_R - 2, 0, 7); c.stroke();
    c.setLineDash([]);
  }

  private drawAim(c: CanvasRenderingContext2D): void {
    const s = this.match.striker, a = this.aim!;
    const { x1, x2, y } = this.match.board.baseline;
    // The rubber band wraps behind the striker, stretched by the pull.
    const power = pullPower(this.pull.len);
    const ux = this.pull.x / this.pull.len, uy = this.pull.y / this.pull.len;
    const bx = s.x + ux * (STRIKER_R * 0.6 + 14 * power), by = s.y + uy * (STRIKER_R * 0.6 + 14 * power);
    c.lineWidth = 6 - 2 * power;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = '#e8246f';
    c.beginPath(); c.moveTo(x1, y); c.lineTo(bx, by); c.lineTo(x2, y); c.stroke();
    // Dotted path, up to the first wall or disc only.
    const dx = a.x - s.x, dy = a.y - s.y, len = Math.sqrt(dx * dx + dy * dy);
    const gap = 15;
    const flow = (this.time * 26) % gap;
    for (let t = STRIKER_R + 6 + flow; t < len; t += gap) {
      const x = s.x + (dx * t) / len, yy = s.y + (dy * t) / len;
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x, yy, 5.6, 0, 7); c.fill();
      c.fillStyle = '#e0352b'; c.beginPath(); c.arc(x, yy, 3, 0, 7); c.fill();
    }
    c.strokeStyle = 'rgba(255,255,255,0.95)';
    c.lineWidth = 3;
    c.setLineDash([7, 6]);
    c.beginPath(); c.arc(a.x, a.y, s.r - 1, 0, 7); c.stroke();
    c.setLineDash([]);
    // Pull line under the striker shows how strong the shot is.
    c.strokeStyle = 'rgba(255,255,255,0.35)';
    c.lineWidth = 5;
    c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x + this.pull.x, s.y + this.pull.y); c.stroke();
    c.fillStyle = power > 0.7 ? '#ff3b30' : '#ffc21a';
    c.beginPath(); c.arc(s.x + this.pull.x, s.y + this.pull.y, 7 + 5 * power, 0, 7); c.fill();
    c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
  }

  private drawFalling(c: CanvasRenderingContext2D, f: Falling, ratio: number): void {
    // Jump up big for a moment so the funny face is seen, then drop in.
    const k = f.age / 0.85;
    const move = Math.min(1, k * 3);
    const size = k < 0.35 ? 1 + 0.35 * Math.sin((k / 0.35) * Math.PI * 0.5) : 1.35 * (1 - (k - 0.35) / 0.65);
    if (size < 0.05) return;
    drawDisc(c, {
      gear: this.gear(f.id), skin: f.skin, x: f.x + (f.px - f.x) * move, y: f.y + (f.py - f.y) * move, r: f.r * size, ch: this.chars[f.id],
      king: f.id > 0 && this.match.discs[f.id - 1].king, spin: k * 7, alpha: Math.min(1, (1 - k) * 4),
    }, f.r * 1.35 * ratio);
  }

  private drawParty(c: CanvasRenderingContext2D, ratio: number): void {
    // Everyone who fell pops back up to celebrate together.
    if (this.celebrate < 0.7) return;
    const discs = this.match.targets, t = this.celebrate - 0.7;
    const gap = Math.min(54, 300 / discs.length);
    discs.forEach((d, i) => {
      const k = Math.min(1, Math.max(0, (t - i * 0.06) / 0.25));
      if (k <= 0) return;
      const ch = this.chars[d.id];
      if (ch.mood !== 'happy') { ch.rest('happy'); ch.react('happy', 1); ch.time = i * 0.35; }
      const x = 180 + (i - (discs.length - 1) / 2) * gap, y = 262;
      const r = this.match.body(d.id).r * 1.25;
      drawShadow(c, x, y, r * k);
      drawDisc(c, { skin: d.type, x, y, r: r * k, ch, king: d.king, gear: this.gear(d.id) }, r * ratio);
    });
  }

  private drawTag(c: CanvasRenderingContext2D, id: number, x: number, y: number): void {
    const name = this.opt.names[id - 1];
    if (!name) return;
    c.font = '700 10.5px "Baloo 2"';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const w = c.measureText(name).width + 10;
    c.fillStyle = 'rgba(255,255,255,0.88)';
    c.beginPath(); c.roundRect(x - w / 2, y - 1, w, 13, 6.5); c.fill();
    c.fillStyle = this.opt.targetId === id ? '#d3202b' : '#5a2f12';
    c.fillText(name, x, y + 6.4);
  }

  private drawTargetMark(c: CanvasRenderingContext2D, x: number, y: number, r: number): void {
    c.strokeStyle = '#e0352b';
    c.lineWidth = 3;
    c.setLineDash([8, 7]);
    c.lineDashOffset = -this.time * 18;
    c.beginPath(); c.arc(x, y + 3, r + 8, 0, 7); c.stroke();
    c.setLineDash([]);
  }

  private drawSuperGlow(c: CanvasRenderingContext2D, x: number, y: number, r: number): void {
    c.strokeStyle = '#ffd23f';
    c.lineWidth = 3.5;
    c.globalAlpha = 0.65 + 0.35 * Math.sin(this.time * 6);
    c.beginPath(); c.arc(x, y - 2, r + 5, 0, 7); c.stroke();
    c.globalAlpha = 1;
  }

  /** An animated finger: press, drag down, release. No words needed. */
  private drawFinger(c: CanvasRenderingContext2D): void {
    const s = this.match.striker, target = this.match.discs[0];
    const k = (this.time % 2.2) / 2.2;
    const dx = s.x - target.x, dy = s.y - target.y, len = Math.sqrt(dx * dx + dy * dy);
    const drag = Math.max(0, Math.min(1, (k - 0.18) / 0.45));
    const pull = (1 - (1 - drag) ** 2) * 82;
    const x = s.x + (dx / len) * pull, y = s.y + (dy / len) * pull;
    if (k < 0.85) {
      c.setLineDash([2, 11]);
      c.lineCap = 'round';
      c.lineWidth = 7;
      c.strokeStyle = '#ffffff';
      c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(x, y); c.stroke();
      c.setLineDash([]);
    }
    c.save();
    c.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : Math.min(1, k * 8);
    c.translate(x, y);
    const press = k > 0.12 && k < 0.78 ? 0.92 : 1.06;
    c.scale(press, press);
    c.rotate(-0.25);
    c.fillStyle = '#ffffff';
    c.strokeStyle = '#3d1259';
    c.lineWidth = 3;
    c.lineJoin = 'round';
    c.beginPath();
    c.roundRect(-7, -4, 14, 40, 7);
    c.fill(); c.stroke();
    c.beginPath();
    c.roundRect(-9, 22, 40, 34, 12);
    c.fill(); c.stroke();
    c.fillRect(-5.4, 16, 10.8, 16);
    c.beginPath();
    c.moveTo(12, 24); c.lineTo(12, 36); c.moveTo(21.5, 24); c.lineTo(21.5, 36);
    c.stroke();
    c.restore();
  }
}
