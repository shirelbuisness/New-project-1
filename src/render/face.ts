// Draws every facial expression in code. All sizes are relative to the disc
// radius, so (0,0) is the middle of the face and 1 is its edge.
import type { Character } from '../characters/character.ts';

export interface FaceColors { line: string; style: FaceStyle }

const INK = '#1c1512';
const MOUTH = '#3a0d0a';
const TONGUE = '#ff7a8c';
const mix = (a: number, b: number, k: number): number => a + (b - a) * Math.max(0, Math.min(1, k));

export function drawFace(c: CanvasRenderingContext2D, ch: Character, colors: FaceColors): void {
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const queen = colors.style === 'french';
  if (queen && (ch.mood === 'laughing' || ch.mood === 'relieved')) { hoHo(c, ch, colors); c.restore(); return; }
  switch (ch.mood) {
    case 'falling': dizzy(c, ch, colors); break;
    case 'laughing': laughing(c, ch, colors); break;
    case 'happy': happy(c, ch, colors); break;
    case 'sleeping': sleeping(c, ch, colors); break;
    case 'relieved': relieved(c, ch, colors); break;
    case 'sad': sad(c, ch, colors); break;
    case 'angry': angry(c, ch, colors); break;
    default: awake(c, ch, colors);
  }
  if (ch.mood === 'hit') stars(c, ch);
  c.restore();
}

function eye(c: CanvasRenderingContext2D, x: number, y: number, r: number, pupil: number,
  look: { x: number; y: number }, open: number): void {
  c.save();
  c.translate(x, y);
  c.scale(1, Math.max(0.08, open));
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.fillStyle = '#fff';
  c.fill();
  c.lineWidth = 0.065;
  c.strokeStyle = INK;
  c.stroke();
  const room = Math.max(0, r - pupil - 0.045);
  c.beginPath();
  c.arc(look.x * room, look.y * room, pupil, 0, 7);
  c.fillStyle = INK;
  c.fill();
  c.restore();
}

function brow(c: CanvasRenderingContext2D, x: number, y: number, tilt: number, color: string): void {
  c.beginPath();
  c.moveTo(x - 0.24, y - tilt);
  c.lineTo(x + 0.24, y + tilt);
  c.lineWidth = 0.09;
  c.strokeStyle = color;
  c.stroke();
}

function sweat(c: CanvasRenderingContext2D, x: number, y: number, size: number): void {
  c.beginPath();
  c.moveTo(x, y - size);
  c.bezierCurveTo(x + size * 0.9, y + size * 0.1, x + size * 0.6, y + size * 0.9, x, y + size * 0.9);
  c.bezierCurveTo(x - size * 0.6, y + size * 0.9, x - size * 0.9, y + size * 0.1, x, y - size);
  c.fillStyle = '#7fd8ff';
  c.fill();
  c.lineWidth = 0.045;
  c.strokeStyle = '#1577ad';
  c.stroke();
}

/** Wide open mouth with a flat top, for screaming and laughing. */
function bigMouth(c: CanvasRenderingContext2D, y: number, w: number, h: number): void {
  c.beginPath();
  c.moveTo(-w, y);
  c.quadraticCurveTo(0, y - h * 0.16, w, y);
  c.bezierCurveTo(w, y + h * 0.95, w * 0.4, y + h, 0, y + h);
  c.bezierCurveTo(-w * 0.4, y + h, -w, y + h * 0.95, -w, y);
  c.closePath();
  c.fillStyle = MOUTH;
  c.fill();
  c.save();
  c.clip();
  c.beginPath();
  c.ellipse(0, y + h * 0.95, w * 0.55, h * 0.36, 0, 0, 7);
  c.fillStyle = TONGUE;
  c.fill();
  c.restore();
  c.lineWidth = 0.05;
  c.strokeStyle = INK;
  c.stroke();
}

/** 'flat' and 'smirk' are deadpan; 'french' is the queen, drawn like a comic book. */
export type FaceStyle = 'flat' | 'smirk' | 'french';

function path(c: CanvasRenderingContext2D, d: string, fill: string | null, stroke: string | null, width: number): void {
  const p = new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
}

function oval(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string, line = 0): void {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, 7);
  c.fillStyle = fill;
  c.fill();
  if (line > 0) { c.strokeStyle = INK; c.lineWidth = line; c.stroke(); }
}

/** Not impressed until the aim line finds them, then pure shock. */
function awake(c: CanvasRenderingContext2D, ch: Character, colors: FaceColors): void {
  const f = ch.fear;
  const shocked = f > 0.24 || ch.mood === 'hit';
  if (colors.style === 'french') french(c, ch, colors, shocked);
  else if (shocked) shock(c, ch);
  else bored(c, ch, colors);
  if (f > 0.55) sweat(c, 0.82, -0.5 + ((ch.time * 0.5) % 0.3) * f, 0.17 * Math.min(1, (f - 0.55) * 5));
  if (f > 0.8) sweat(c, -0.84, -0.42 + ((ch.time * 0.8 + 0.4) % 0.35), 0.15 * Math.min(1, (f - 0.8) * 8));
}

/** The faces a waiting disc pulls, one after the other. */
export const IDLE_FACES = ['bored', 'brow', 'eyeroll', 'bored', 'sideeye', 'wink', 'tongue', 'bored', 'yawn', 'smug'] as const;
export type IdleFace = (typeof IDLE_FACES)[number];
const IDLE_SECONDS = 2.6;

/** Every disc starts at a random time, so neighbours are out of step. */
export function idleFace(time: number): IdleFace {
  const slot = Math.floor(time / IDLE_SECONDS);
  return IDLE_FACES[(slot * 7 + 3) % IDLE_FACES.length];
}

/** One eye under a lid. `lid` is how far it has come down: 0 = wide, 1 = shut. */
function lidded(c: CanvasRenderingContext2D, x: number, y: number, r: number, lid: number, px: number, py: number): void {
  if (lid > 0.9) {
    path(c, `M ${x - r} ${y} Q ${x} ${y + r * 0.6} ${x + r} ${y}`, null, INK, 0.1);
    return;
  }
  const cut = y - r + 2 * r * lid;
  c.save();
  c.beginPath();
  c.rect(x - r - 0.1, cut, 2 * r + 0.2, 2 * r);
  c.clip();
  oval(c, x, y, r, r, '#fff', 0.07);
  const room = r * 0.45;
  oval(c, x + px * room, Math.max(cut + r * 0.22, y + py * room), r * 0.4, r * 0.4, INK);
  oval(c, x + px * room - r * 0.13, Math.max(cut + r * 0.12, y + py * room - r * 0.14), r * 0.11, r * 0.11, '#fff');
  c.restore();
  const half = r * Math.sqrt(Math.max(0, 1 - (2 * lid - 1) ** 2));
  path(c, `M ${x - half - 0.07} ${cut} L ${x + half + 0.07} ${cut}`, null, INK, 0.1);
}

/** Not impressed, in many ways. */
function bored(c: CanvasRenderingContext2D, ch: Character, colors: FaceColors): void {
  const face = idleFace(ch.time);
  const smirk = colors.style === 'smirk';
  const looking = ch.look.x * (0.6 + 0.4 * ch.suspicion);
  // Left and right: size, lid and pupil.
  const r = [0.29, 0.29];
  const lid = [0.45, 0.45];
  let px = looking;
  let py = 0.2 + ch.look.y * 0.3;
  if (face === 'brow') { r[0] = 0.22; r[1] = 0.37; lid[1] = 0.18; }
  if (face === 'eyeroll') { lid[0] = lid[1] = 0.22; px = Math.sin(ch.time * 4) * 0.5; py = -1; }
  if (face === 'sideeye') { px = smirk ? -1 : 1; lid[0] = lid[1] = 0.55; }
  if (face === 'wink') lid[0] = 1;
  if (face === 'yawn') { lid[0] = lid[1] = 1; }
  if (face === 'smug') { lid[0] = lid[1] = 0.62; }
  if (face === 'tongue') { r[0] = 0.34; r[1] = 0.23; lid[0] = 0.15; }
  for (let i = 0; i < 2; i++) lidded(c, i === 0 ? -0.33 : 0.33, -0.16, r[i], Math.max(lid[i], ch.blink), px, py);

  const line = colors.line;
  if (face === 'brow') path(c, 'M 0.08 -0.62 Q 0.36 -0.82 0.62 -0.58 M -0.56 -0.42 L -0.14 -0.4', null, line, 0.09);
  if (face === 'sideeye') path(c, 'M -0.58 -0.52 L -0.12 -0.44 M 0.12 -0.44 L 0.58 -0.52', null, line, 0.09);

  if (face === 'yawn') {
    const gape = Math.sin(Math.PI * ((ch.time / IDLE_SECONDS) % 1));
    oval(c, 0, 0.45, 0.1 + 0.13 * gape, 0.07 + 0.25 * gape, MOUTH, 0.05);
  } else if (face === 'tongue') {
    path(c, 'M -0.06 0.42 Q -0.06 0.76 0.13 0.74 Q 0.3 0.72 0.26 0.4 Z', TONGUE, INK, 0.05);
    path(c, 'M -0.26 0.4 Q 0.02 0.48 0.34 0.37', null, line, 0.09);
  } else if (face === 'smug' || (smirk && face !== 'eyeroll')) {
    path(c, 'M -0.26 0.42 Q 0.06 0.56 0.34 0.3 M 0.28 0.26 L 0.4 0.36', null, line, 0.09);
  } else if (face === 'eyeroll') {
    path(c, 'M -0.24 0.5 Q 0 0.34 0.24 0.48', null, line, 0.09);
  } else {
    path(c, `M -0.22 0.43 L 0.22 ${0.43 - 0.07 * ch.suspicion}`, null, line, 0.09);
  }
}

/** Huge eyes and pin-point pupils. It gets worse the harder you pull. */
function shock(c: CanvasRenderingContext2D, ch: Character): void {
  const k = Math.max(0, Math.min(1, (ch.fear - 0.24) / 0.76));
  const shake = k > 0.6 ? Math.sin(ch.time * 60) * 0.025 : 0;
  // Three kinds of panic, chosen by the disc's own clock at the time.
  const kind = Math.floor(ch.time / 7) % 3;
  const left = mix(0.27, kind === 1 ? 0.3 : 0.4, k);
  const right = mix(0.27, kind === 1 ? 0.48 : 0.4, k);
  for (const [x, r] of [[-0.34, left], [0.34, right]]) {
    oval(c, x + shake, -0.17, r, r * 1.05, '#fff', 0.07);
    const dot = mix(0.09, 0.035, k);
    oval(c, x + ch.look.x * 0.07 + shake * 2, -0.17 + ch.look.y * 0.07, dot, dot, INK);
  }
  if (k < 0.4) {
    oval(c, 0.02, 0.46, 0.09 + 0.08 * k, 0.09 + 0.12 * k, MOUTH, 0.04);
  } else if (kind === 2) {
    // Clenched teeth.
    path(c, 'M -0.42 0.36 L 0.42 0.36 Q 0.5 0.66 0.36 0.68 L -0.36 0.68 Q -0.5 0.66 -0.42 0.36 Z', '#fff', INK, 0.07);
    path(c, 'M -0.42 0.52 L 0.42 0.52 M -0.21 0.37 L -0.21 0.67 M 0 0.37 L 0 0.67 M 0.21 0.37 L 0.21 0.67', null, INK, 0.04);
  } else {
    bigMouth(c, mix(0.3, 0.2, k), mix(0.22, 0.44, k), mix(0.34, 0.7, k));
  }
}

/**
 * The queen: spoiled, and far above all of this. Heavy eyelids, chin up,
 * pearls, a beauty spot. She looks down her nose at everyone.
 */
function french(c: CanvasRenderingContext2D, ch: Character, colors: FaceColors, shocked: boolean): void {
  const face = idleFace(ch.time);
  const line = colors.line;
  if (!shocked) { c.rotate(-0.12); c.translate(0, -0.05); } // chin well in the air

  const shut = !shocked && (face === 'smug' || face === 'yawn');
  for (const [x, side] of [[-0.3, -1], [0.3, 1]]) {
    if (shocked) {
      const r = 0.23 + 0.08 * ch.fear;
      oval(c, x, -0.2, r, r * 1.1, '#fff', 0.055);
      oval(c, x + ch.look.x * 0.07, -0.18 + ch.look.y * 0.07, 0.055, 0.065, INK);
      continue;
    }
    const closed = shut || ch.blink > 0.5 || (face === 'wink' && side < 0);
    if (closed) {
      path(c, `M ${x - 0.2} -0.2 Q ${x} -0.06 ${x + 0.2} -0.2`, null, line, 0.08);
    } else {
      const py = face === 'eyeroll' ? -0.19 : -0.11;
      const px = face === 'eyeroll' ? side * 0.01 + Math.sin(ch.time * 3) * 0.07 : face === 'sideeye' ? 0.09 : ch.look.x * 0.04;
      path(c, `M ${x - 0.19} -0.2 Q ${x} 0.02 ${x + 0.19} -0.2 Z`, '#fff', INK, 0.045);
      oval(c, x + px, py, 0.065, 0.07, INK);
      // Violet eyeshadow and the heavy lid.
      path(c, `M ${x - 0.2} -0.2 Q ${x} -0.36 ${x + 0.2} -0.2 Z`, '#c79bff', null, 0);
      path(c, `M ${x - 0.21} -0.2 L ${x + 0.21} -0.2`, null, INK, 0.085);
    }
    // Three long lashes on the outer corner.
    path(c, `M ${x + side * 0.19} -0.2 l ${side * 0.13} -0.07 M ${x + side * 0.14} -0.23 l ${side * 0.08} -0.11 M ${x + side * 0.07} -0.26 l ${side * 0.03} -0.11`, null, line, 0.04);
  }
  // Calm brows; one goes up only for "Excuse me?"
  path(c, shocked ? 'M -0.5 -0.62 q 0.16 -0.18 0.34 -0.06 M 0.12 -0.68 q 0.18 -0.12 0.34 0.06'
    : face === 'brow' ? 'M -0.48 -0.45 q 0.18 -0.1 0.36 -0.01 M 0.1 -0.54 q 0.2 -0.24 0.46 -0.02'
    : 'M -0.48 -0.45 q 0.18 -0.1 0.36 -0.01 M 0.12 -0.46 q 0.18 -0.09 0.36 0.01', null, line, 0.055);
  // A little turned-up nose, and the beauty spot.
  path(c, 'M -0.01 -0.04 Q 0.01 0.11 0.13 0.08 Q 0.1 0.17 -0.02 0.16', null, line, 0.055);
  oval(c, 0.4, 0.36, 0.035, 0.035, INK);

  // The fan comes and goes: open over her mouth, folded at her side, or put away.
  if (!shocked && (face === 'brow' || face === 'sideeye')) foldedFan(c);

  if (shocked) {
    // Lipstick all the way round: a red stripe on top alone reads as a moustache.
    const rx = 0.16 + 0.06 * ch.fear, ry = 0.19 + 0.08 * ch.fear;
    oval(c, 0, 0.56, rx + 0.07, ry + 0.07, '#d6123f', 0.04);
    oval(c, 0, 0.56, rx, ry, MOUTH, 0.035);
  } else if (face === 'tongue' || face === 'bored') {
    // Behind her fan.
    path(c, 'M 0 0.92 L -0.7 0.42 Q 0 0.08 0.7 0.42 Z', '#ff4f8b', INK, 0.06);
    path(c, 'M 0 0.92 L -0.38 0.28 M 0 0.92 L 0 0.25 M 0 0.92 L 0.38 0.28', null, '#ffd23f', 0.05);
    oval(c, 0, 0.9, 0.07, 0.07, '#ffd23f', 0.035);
  } else if (face === 'wink') {
    oval(c, 0, 0.45, 0.09, 0.11, '#d6123f', 0.04);
    const t = (ch.time / IDLE_SECONDS) % 1;
    c.save();
    c.translate(0.45 + t * 0.35, 0.3 - t * 0.6);
    path(c, 'M 0 0.14 C -0.24 -0.04 -0.1 -0.2 0 -0.06 C 0.1 -0.2 0.24 -0.04 0 0.14 Z', '#ff3d7f', INK, 0.035);
    c.restore();
  } else if (face === 'yawn') {
    oval(c, 0, 0.44, 0.1, 0.13, MOUTH, 0.05);
    // A dainty gloved hand.
    path(c, 'M 0.1 0.52 Q 0.2 0.36 0.34 0.46 L 0.6 0.66 Q 0.5 0.86 0.3 0.74 Z', '#fff', INK, 0.05);
  } else if (face === 'eyeroll' || face === 'sideeye') {
    // A sulky pout, pushed to one side.
    path(c, 'M -0.04 0.44 Q 0.04 0.32 0.13 0.41 Q 0.22 0.32 0.29 0.44 Q 0.13 0.6 -0.04 0.44 Z', '#d6123f', INK, 0.04);
  } else {
    // Small, plump and unimpressed: corners turned down.
    path(c, 'M -0.22 0.47 Q -0.1 0.31 0 0.39 Q 0.1 0.31 0.22 0.47 Q 0.1 0.41 0 0.45 Q -0.1 0.41 -0.22 0.47 Z', '#d6123f', INK, 0.035);
    path(c, 'M -0.13 0.48 Q 0 0.63 0.13 0.48 Q 0 0.52 -0.13 0.48 Z', '#d6123f', INK, 0.035);
  }
}

function smile(c: CanvasRenderingContext2D, y: number, w: number, depth: number, color: string): void {
  c.beginPath();
  c.moveTo(-w, y);
  c.quadraticCurveTo(0, y + depth, w, y);
  c.lineWidth = 0.08;
  c.strokeStyle = color;
  c.stroke();
}

/** Curved closed eyes: up = laughing, down = asleep. */
function closedEyes(c: CanvasRenderingContext2D, y: number, up: number, color: string): void {
  c.lineWidth = 0.1;
  c.strokeStyle = color;
  for (const x of [-0.35, 0.35]) {
    c.beginPath();
    c.moveTo(x - 0.23, y);
    c.quadraticCurveTo(x, y - up, x + 0.23, y);
    c.stroke();
  }
}

function laughing(c: CanvasRenderingContext2D, ch: Character, colors: FaceColors): void {
  const bob = Math.sin(ch.time * 34) * 0.03;
  closedEyes(c, -0.12 + bob, 0.32, colors.line);
  bigMouth(c, 0.12 + bob, 0.46, 0.6);
  const drip = (ch.time * 1.6) % 0.4;
  sweat(c, -0.8, -0.05 + drip, 0.13);
  sweat(c, 0.8, -0.05 + ((drip + 0.2) % 0.4), 0.13);
}

function happy(c: CanvasRenderingContext2D, _ch: Character, colors: FaceColors): void {
  closedEyes(c, -0.12, 0.3, colors.line);
  bigMouth(c, 0.16, 0.36, 0.42);
}

function dizzy(c: CanvasRenderingContext2D, ch: Character, colors: FaceColors): void {
  for (const x of [-0.34, 0.34]) {
    c.save();
    c.translate(x, -0.15);
    c.beginPath();
    c.arc(0, 0, 0.29, 0, 7);
    c.fillStyle = '#fff';
    c.fill();
    c.lineWidth = 0.065;
    c.strokeStyle = INK;
    c.stroke();
    c.rotate(ch.time * 9);
    c.beginPath();
    for (let a = 0; a < 12; a += 0.4) {
      const r = (a / 12) * 0.21;
      if (a === 0) c.moveTo(0, 0);
      else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.lineWidth = 0.055;
    c.stroke();
    c.restore();
  }
  c.beginPath();
  c.moveTo(-0.3, 0.38);
  c.quadraticCurveTo(-0.18, 0.26, -0.05, 0.38);
  c.quadraticCurveTo(0.08, 0.5, 0.3, 0.36);
  c.lineWidth = 0.08;
  c.strokeStyle = colors.line;
  c.stroke();
  c.beginPath();
  c.moveTo(0.05, 0.42);
  c.lineTo(0.27, 0.38);
  c.lineTo(0.3, 0.62);
  c.quadraticCurveTo(0.2, 0.76, 0.1, 0.62);
  c.closePath();
  c.fillStyle = TONGUE;
  c.fill();
  c.lineWidth = 0.05;
  c.strokeStyle = INK;
  c.stroke();
}

function sleeping(c: CanvasRenderingContext2D, ch: Character, colors: FaceColors): void {
  closedEyes(c, -0.1, -0.2, colors.line);
  const snore = 0.5 + 0.5 * Math.sin(ch.time * 2.4);
  c.beginPath();
  c.ellipse(0.05, 0.38, 0.08 + snore * 0.07, 0.07 + snore * 0.1, 0, 0, 7);
  c.fillStyle = MOUTH;
  c.fill();
}

/** Missed me! One eye shut, tongue out, wagging from side to side. */
function relieved(c: CanvasRenderingContext2D, ch: Character, colors: FaceColors): void {
  const wag = Math.sin(ch.time * 14);
  path(c, 'M -0.56 -0.3 L -0.18 -0.14 L -0.56 0.02', null, colors.line, 0.11);
  oval(c, 0.34, -0.17, 0.3, 0.32, '#fff', 0.07);
  oval(c, 0.34 + wag * 0.08, -0.14, 0.13, 0.13, INK);
  c.save();
  c.translate(0, 0.34);
  c.rotate(wag * 0.25);
  path(c, 'M -0.24 0 Q -0.26 0.72 0 0.72 Q 0.26 0.72 0.24 0 Z', TONGUE, INK, 0.06);
  path(c, 'M 0 0.08 L 0 0.48', null, '#d6405a', 0.045);
  c.restore();
  path(c, 'M -0.44 0.34 Q 0 0.44 0.44 0.3', null, colors.line, 0.09);
}

/** The queen does not stick her tongue out. She laughs behind her fan. */
function hoHo(c: CanvasRenderingContext2D, ch: Character, colors: FaceColors): void {
  const bob = Math.sin(ch.time * 16) * 0.04;
  path(c, `M -0.5 ${-0.14 + bob} Q -0.3 ${-0.34 + bob} -0.1 ${-0.14 + bob} M 0.1 ${-0.14 + bob} Q 0.3 ${-0.34 + bob} 0.5 ${-0.14 + bob}`, null, colors.line, 0.09);
  path(c, 'M -0.46 -0.46 q 0.18 -0.1 0.36 -0.01 M 0.1 -0.56 q 0.2 -0.2 0.44 -0.02', null, colors.line, 0.055);
  c.save();
  c.translate(0, bob * 2);
  path(c, 'M 0 0.98 L -0.76 0.4 Q 0 0 0.76 0.4 Z', '#ff4f8b', INK, 0.06);
  path(c, 'M 0 0.98 L -0.42 0.25 M 0 0.98 L 0 0.2 M 0 0.98 L 0.42 0.25', null, '#ffd23f', 0.05);
  c.restore();
}

/** Drawn last, above hats and hair, so nothing hides it. */
export function drawShout(c: CanvasRenderingContext2D, ch: Character, colors: FaceColors): void {
  const laughing = ch.mood === 'laughing' || ch.mood === 'relieved';
  if (!laughing) return;
  const x = Math.sin(ch.time * 11) * 0.1;
  const y = -1.45 - Math.abs(Math.sin(ch.time * 14)) * 0.08;
  if (colors.style === 'french') words(c, 'ho ho!', x, y - 0.3, '#7b2ff0');
  else words(c, ch.mood === 'relieved' ? 'NYAH!' : 'HA HA!', x, y, '#e3124a');
}

function foldedFan(c: CanvasRenderingContext2D): void {
  c.save();
  c.translate(0.62, 0.62);
  c.rotate(0.6);
  path(c, 'M -0.09 -0.56 L 0.09 -0.56 L 0.05 0.34 L -0.05 0.34 Z', '#ff4f8b', INK, 0.055);
  path(c, 'M -0.03 -0.54 L -0.01 0.3 M 0.04 -0.54 L 0.02 0.3', null, '#ffd23f', 0.028);
  oval(c, 0, 0.32, 0.07, 0.07, '#ffd23f', 0.035);
  c.restore();
}

/** A small shout above the face. */
function words(c: CanvasRenderingContext2D, text: string, x: number, y: number, color: string): void {
  c.save();
  c.translate(x, y);
  c.scale(0.01, 0.01);
  c.font = "800 42px 'Baloo 2', sans-serif";
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineWidth = 11;
  c.strokeStyle = '#fff';
  c.strokeText(text, 0, 0);
  c.fillStyle = color;
  c.fillText(text, 0, 0);
  c.restore();
}

/** Bonk: little stars circling over the head. */
function stars(c: CanvasRenderingContext2D, ch: Character): void {
  for (let i = 0; i < 3; i++) {
    const a = ch.time * 8 + (i * Math.PI * 2) / 3;
    const x = Math.cos(a) * 0.8;
    const y = -0.95 + Math.sin(a) * 0.22;
    path(c, `M ${x} ${y - 0.2} L ${x + 0.06} ${y - 0.06} L ${x + 0.2} ${y} L ${x + 0.06} ${y + 0.06} L ${x} ${y + 0.2} L ${x - 0.06} ${y + 0.06} L ${x - 0.2} ${y} L ${x - 0.06} ${y - 0.06} Z`, '#ffe14d', INK, 0.04);
  }
}

function sad(c: CanvasRenderingContext2D, ch: Character, colors: FaceColors): void {
  eye(c, -0.33, -0.12, 0.27, 0.13, { x: 0, y: 0.5 }, 1);
  eye(c, 0.33, -0.12, 0.27, 0.13, { x: 0, y: 0.5 }, 1);
  brow(c, -0.36, -0.52, -0.09, colors.line);
  brow(c, 0.36, -0.52, 0.09, colors.line);
  smile(c, 0.5, 0.22, -0.18, colors.line);
  sweat(c, 0.5, 0.2 + ((ch.time * 0.8) % 0.4), 0.12);
}

/** Out of the game and holding a grudge: heavy brows, gritted teeth. */
function angry(c: CanvasRenderingContext2D, ch: Character, colors: FaceColors): void {
  const fume = Math.sin(ch.time * 9) * 0.025;
  for (const x of [-0.34, 0.34]) eye(c, x, -0.1, 0.25, 0.11, ch.look, 1 - ch.blink);
  path(c, `M -0.68 ${-0.58 + fume} L -0.08 ${-0.26 + fume} M 0.68 ${-0.58 + fume} L 0.08 ${-0.26 + fume}`, null, colors.line, 0.15);
  path(c, 'M -0.36 0.42 Q 0 0.26 0.36 0.42 L 0.34 0.62 Q 0 0.52 -0.34 0.62 Z', '#fff', INK, 0.06);
  path(c, 'M -0.12 0.36 L -0.12 0.56 M 0.12 0.36 L 0.12 0.56', null, INK, 0.035);
  // The comic sign for a temper.
  c.save();
  c.translate(0.72, -0.72);
  const s = 1 + fume * 6;
  c.scale(s, s);
  path(c, 'M -0.24 -0.08 Q -0.08 -0.08 -0.08 -0.24 M 0.08 -0.24 Q 0.08 -0.08 0.24 -0.08 M 0.24 0.08 Q 0.08 0.08 0.08 0.24 M -0.08 0.24 Q -0.08 0.08 -0.24 0.08', null, '#ff1f3d', 0.1);
  c.restore();
}
