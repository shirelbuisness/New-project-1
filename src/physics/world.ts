// The physics world. No graphics and no randomness: the same shot always gives
// the same result. Only + - * / and Math.sqrt are used, because those give
// identical results on every phone (Math.sin, for example, may not).
import {
  BUMPER_BOUNCE, DISC_BOUNCE, DRAG, DT, FRICTION, MAX_PULL, MAX_SHOT_SECONDS, MAX_SPEED,
  MIN_PULL, MIN_SPEED, POCKET_R, PUDDLE_FACTOR, STOP_SPEED, WALL_BOUNCE,
} from './constants.ts';

export interface Point { x: number; y: number }

export type BoardShape =
  | { type: 'polygon'; points: Point[] }
  | { type: 'circle'; x: number; y: number; r: number };

export interface Crate { x: number; y: number; w: number; h: number }
export interface Puddle { x: number; y: number; r: number }
/** A springy peg: whatever touches it leaves faster than it came. */
export interface Bumper { x: number; y: number; r: number }

export interface Arena {
  shape: BoardShape;
  pockets: Point[];
  crates: Crate[];
  puddles: Puddle[];
  bumpers: Bumper[];
}

export interface Body {
  id: number;
  x: number; y: number;
  vx: number; vy: number;
  r: number; mass: number;
  /** False once it is in a pocket. */
  active: boolean;
  /** A sleeping disc is a rock: the first hit only wakes it up. */
  asleep: boolean;
}

export type PhysicsEvent =
  | { type: 'hit'; t: number; a: number; b: number; speed: number; x: number; y: number }
  | { type: 'wall'; t: number; id: number; speed: number; x: number; y: number }
  | { type: 'wake'; t: number; id: number }
  | { type: 'bumper'; t: number; id: number; speed: number; x: number; y: number }
  | { type: 'pocket'; t: number; id: number; pocket: number };

export interface World {
  arena: Arena;
  bodies: Body[];
  steps: number;
  moving: boolean;
}

export function cloneBodies(bodies: Body[]): Body[] {
  return bodies.map((b) => ({ ...b }));
}

/** Pull vector (finger minus striker) to launch velocity. Null = cancelled. */
export function launchVelocity(pullX: number, pullY: number): Point | null {
  const len = Math.sqrt(pullX * pullX + pullY * pullY);
  if (len < MIN_PULL) return null;
  const power = pullPower(len);
  const speed = MIN_SPEED + (MAX_SPEED - MIN_SPEED) * power;
  return { x: (-pullX / len) * speed, y: (-pullY / len) * speed };
}

/** 0 at the cancel zone, 1 at full pull. */
export function pullPower(len: number): number {
  return Math.min(1, Math.max(0, (len - MIN_PULL) / (MAX_PULL - MIN_PULL)));
}

function bounceOff(b: Body, nx: number, ny: number, push: number): number {
  b.x += nx * push;
  b.y += ny * push;
  const vn = b.vx * nx + b.vy * ny;
  if (vn >= 0) return 0;
  b.vx -= (1 + WALL_BOUNCE) * vn * nx;
  b.vy -= (1 + WALL_BOUNCE) * vn * ny;
  return -vn;
}

/** Bounces a body off the board edge. Returns the impact speed (0 = none). */
function hitBoardEdge(b: Body, shape: BoardShape): number {
  if (shape.type === 'circle') {
    const dx = shape.x - b.x, dy = shape.y - b.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    const over = d - (shape.r - b.r);
    return over > 0 ? bounceOff(b, dx / d, dy / d, over) : 0;
  }
  let impact = 0;
  const p = shape.points;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], c = p[(i + 1) % p.length];
    impact = Math.max(impact, hitSegment(b, a.x, a.y, c.x, c.y));
  }
  return impact;
}

function hitSegment(b: Body, ax: number, ay: number, cx: number, cy: number): number {
  const ex = cx - ax, ey = cy - ay;
  const k = Math.max(0, Math.min(1, ((b.x - ax) * ex + (b.y - ay) * ey) / (ex * ex + ey * ey)));
  const dx = b.x - (ax + ex * k), dy = b.y - (ay + ey * k);
  const d2 = dx * dx + dy * dy;
  if (d2 >= b.r * b.r || d2 === 0) return 0;
  const d = Math.sqrt(d2);
  return bounceOff(b, dx / d, dy / d, b.r - d);
}

function hitCrate(b: Body, c: Crate): number {
  const px = Math.max(c.x, Math.min(c.x + c.w, b.x));
  const py = Math.max(c.y, Math.min(c.y + c.h, b.y));
  const dx = b.x - px, dy = b.y - py;
  const d2 = dx * dx + dy * dy;
  if (d2 >= b.r * b.r || d2 === 0) return 0;
  const d = Math.sqrt(d2);
  return bounceOff(b, dx / d, dy / d, b.r - d);
}

function hitBumper(b: Body, p: Bumper): number {
  const dx = b.x - p.x, dy = b.y - p.y;
  const reach = b.r + p.r;
  const d2 = dx * dx + dy * dy;
  if (d2 >= reach * reach || d2 === 0) return 0;
  const d = Math.sqrt(d2);
  const nx = dx / d, ny = dy / d;
  b.x += nx * (reach - d);
  b.y += ny * (reach - d);
  const vn = b.vx * nx + b.vy * ny;
  if (vn >= 0) return 0;
  b.vx -= (1 + BUMPER_BOUNCE) * vn * nx;
  b.vy -= (1 + BUMPER_BOUNCE) * vn * ny;
  // Never faster than a full shot, so nothing can slip through a wall.
  const speed = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
  if (speed > MAX_SPEED) { b.vx *= MAX_SPEED / speed; b.vy *= MAX_SPEED / speed; }
  return -vn;
}

function hitBodies(a: Body, b: Body, t: number, events: PhysicsEvent[] | null): void {
  const dx = b.x - a.x, dy = b.y - a.y;
  const reach = a.r + b.r;
  const d2 = dx * dx + dy * dy;
  if (d2 >= reach * reach || d2 === 0) return;
  const d = Math.sqrt(d2);
  const nx = dx / d, ny = dy / d;
  // A sleeping disc does not move, as if it had infinite mass.
  const ia = a.asleep ? 0 : 1 / a.mass;
  const ib = b.asleep ? 0 : 1 / b.mass;
  const sum = ia + ib;
  if (sum === 0) return;
  const over = reach - d;
  a.x -= nx * over * (ia / sum); a.y -= ny * over * (ia / sum);
  b.x += nx * over * (ib / sum); b.y += ny * over * (ib / sum);
  const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (vn >= 0) return;
  const j = (-(1 + DISC_BOUNCE) * vn) / sum;
  a.vx -= j * ia * nx; a.vy -= j * ia * ny;
  b.vx += j * ib * nx; b.vy += j * ib * ny;
  events?.push({ type: 'hit', t, a: a.id, b: b.id, speed: -vn, x: a.x + nx * a.r, y: a.y + ny * a.r });
  for (const s of [a, b]) {
    if (s.asleep) {
      s.asleep = false;
      events?.push({ type: 'wake', t, id: s.id });
    }
  }
}

function slowDown(b: Body, puddles: Puddle[]): void {
  const speed = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
  let factor = 1;
  for (const p of puddles) {
    const dx = b.x - p.x, dy = b.y - p.y;
    if (dx * dx + dy * dy < p.r * p.r) factor = PUDDLE_FACTOR;
  }
  const next = speed - (FRICTION + DRAG * speed) * factor * DT;
  if (next < STOP_SPEED) { b.vx = 0; b.vy = 0; return; }
  b.vx *= next / speed;
  b.vy *= next / speed;
}

/** Moves the world forward by one fixed time step. */
export function step(world: World, events: PhysicsEvent[] | null): void {
  const { arena, bodies } = world;
  world.steps++;
  const t = world.steps * DT;
  for (const b of bodies) {
    if (!b.active || (b.vx === 0 && b.vy === 0)) continue;
    b.x += b.vx * DT;
    b.y += b.vy * DT;
  }
  for (let i = 0; i < bodies.length; i++) {
    if (!bodies[i].active) continue;
    for (let j = i + 1; j < bodies.length; j++) {
      if (bodies[j].active) hitBodies(bodies[i], bodies[j], t, events);
    }
  }
  let moving = false;
  for (const b of bodies) {
    if (!b.active) continue;
    for (const p of arena.bumpers) {
      const speed = hitBumper(b, p);
      if (speed > 0) events?.push({ type: 'bumper', t, id: b.id, speed, x: p.x, y: p.y });
    }
    let impact = 0;
    for (const c of arena.crates) impact = Math.max(impact, hitCrate(b, c));
    impact = Math.max(impact, hitBoardEdge(b, arena.shape));
    if (impact > 0) events?.push({ type: 'wall', t, id: b.id, speed: impact, x: b.x, y: b.y });
    for (let k = 0; k < arena.pockets.length; k++) {
      const dx = b.x - arena.pockets[k].x, dy = b.y - arena.pockets[k].y;
      if (dx * dx + dy * dy < POCKET_R * POCKET_R) {
        b.active = false;
        b.vx = 0; b.vy = 0;
        events?.push({ type: 'pocket', t, id: b.id, pocket: k });
        break;
      }
    }
    if (b.active && (b.vx !== 0 || b.vy !== 0)) {
      slowDown(b, arena.puddles);
      if (b.vx !== 0 || b.vy !== 0) moving = true;
    }
  }
  if (t >= MAX_SHOT_SECONDS) {
    for (const b of bodies) { b.vx = 0; b.vy = 0; }
    moving = false;
  }
  world.moving = moving;
}

/** True if a circle at (x, y) is inside the board and touches nothing. */
export function isFree(arena: Arena, bodies: Body[], x: number, y: number, r: number, ignoreId = -1): boolean {
  if (!insideBoard(arena.shape, x, y, r)) return false;
  for (const c of arena.crates) {
    const dx = x - Math.max(c.x, Math.min(c.x + c.w, x));
    const dy = y - Math.max(c.y, Math.min(c.y + c.h, y));
    if (dx * dx + dy * dy < r * r) return false;
  }
  for (const p of arena.bumpers) {
    const dx = x - p.x, dy = y - p.y;
    if (dx * dx + dy * dy < (r + p.r) * (r + p.r)) return false;
  }
  for (const p of arena.pockets) {
    const dx = x - p.x, dy = y - p.y;
    if (dx * dx + dy * dy < POCKET_R * POCKET_R) return false;
  }
  for (const b of bodies) {
    if (!b.active || b.id === ignoreId) continue;
    const dx = x - b.x, dy = y - b.y;
    if (dx * dx + dy * dy < (r + b.r) * (r + b.r)) return false;
  }
  return true;
}

export function insideBoard(shape: BoardShape, x: number, y: number, r: number): boolean {
  if (shape.type === 'circle') {
    const dx = x - shape.x, dy = y - shape.y;
    return Math.sqrt(dx * dx + dy * dy) <= shape.r - r + 1e-6;
  }
  const p = shape.points;
  let inside = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if (p[i].y > y !== p[j].y > y &&
      x < ((p[j].x - p[i].x) * (y - p[i].y)) / (p[j].y - p[i].y) + p[i].x) inside = !inside;
    const ex = p[i].x - p[j].x, ey = p[i].y - p[j].y;
    const k = Math.max(0, Math.min(1, ((x - p[j].x) * ex + (y - p[j].y) * ey) / (ex * ex + ey * ey)));
    const dx = x - (p[j].x + ex * k), dy = y - (p[j].y + ey * k);
    if (dx * dx + dy * dy < r * r - 1e-6) return false;
  }
  return inside;
}

/** Straight aim line: where the striker first touches a wall or a disc. */
export function castAim(
  arena: Arena, bodies: Body[], x: number, y: number, r: number, dirX: number, dirY: number, ignoreId: number,
): { x: number; y: number; hitId: number | null } {
  let bestT = 2000;
  let hitId: number | null = null;
  for (const b of bodies) {
    if (!b.active || b.id === ignoreId) continue;
    const ox = b.x - x, oy = b.y - y;
    const along = ox * dirX + oy * dirY;
    const side2 = ox * ox + oy * oy - along * along;
    const reach = r + b.r;
    if (along <= 0 || side2 >= reach * reach) continue;
    const t = along - Math.sqrt(reach * reach - side2);
    if (t < bestT) { bestT = Math.max(0, t); hitId = b.id; }
  }
  // Walls and crates: walk along the line until the striker no longer fits.
  for (let t = 0; t < bestT; t += 3) {
    const px = x + dirX * t, py = y + dirY * t;
    let blocked = !insideBoard(arena.shape, px, py, r - 0.5);
    for (const c of arena.crates) {
      const dx = px - Math.max(c.x, Math.min(c.x + c.w, px));
      const dy = py - Math.max(c.y, Math.min(c.y + c.h, py));
      if (dx * dx + dy * dy < r * r) blocked = true;
    }
    if (blocked) { bestT = t; hitId = null; break; }
  }
  return { x: x + dirX * bestT, y: y + dirY * bestT, hitId };
}
