// Draws every facial expression in code. All sizes are relative to the disc
// radius, so (0,0) is the middle of the face and 1 is its edge.
import type { Character } from '../characters/character.ts';

export interface FaceColors { line: string; lid: string }

const INK = '#1c1512';
const MOUTH = '#3a0d0a';
const TONGUE = '#ff7a8c';
const mix = (a: number, b: number, k: number): number => a + (b - a) * Math.max(0, Math.min(1, k));

export function drawFace(c: CanvasRenderingContext2D, ch: Character, colors: FaceColors, isStriker = false): void {
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  switch (ch.mood) {
    case 'falling': dizzy(c, ch, colors); break;
    case 'laughing': laughing(c, ch, colors); break;
    case 'happy': happy(c, ch, colors); break;
    case 'sleeping': sleeping(c, ch, colors); break;
    case 'relieved': relieved(c, ch, colors); break;
    case 'sad': sad(c, ch, colors); break;
    default: awake(c, ch, colors, isStriker);
  }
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

/** Calm, suspicious, surprised, scared and panicking, blended by `fear`. */
function awake(c: CanvasRenderingContext2D, ch: Character, colors: FaceColors, isStriker: boolean): void {
  const f = ch.fear;
  const s = ch.suspicion;
  const panic = Math.max(0, (f - 0.72) / 0.28);
  const surprised = ch.mood === 'hit' ? 1 : 0;
  const eyeR = mix(0.25, 0.43, f) + surprised * 0.07;
  const pupil = mix(0.125, 0.06, f * 1.1) - surprised * 0.03;
  const open = (1 - ch.blink) * mix(1, 0.72, s);
  const eyeX = mix(0.33, 0.4, f);
  const eyeY = mix(-0.16, -0.24, f);
  const look = { x: ch.look.x, y: ch.look.y };
  // In panic the pupils tremble.
  if (panic > 0) look.x += Math.sin(ch.time * 60) * 0.25 * panic;
  eye(c, -eyeX, eyeY, eyeR, pupil, look, open);
  eye(c, eyeX, eyeY, eyeR * (1 + 0.08 * f), pupil, look, open);

  if (s > 0.08) {
    c.globalAlpha = Math.min(1, s * 1.6);
    brow(c, -0.34, -0.47, 0.06, colors.line);
    brow(c, 0.36, -0.52 - 0.12 * s, -0.09 * s, colors.line);
    c.globalAlpha = 1;
  }

  if (f > 0.72) {
    bigMouth(c, mix(0.24, 0.18, panic), mix(0.26, 0.5, panic), mix(0.42, 0.66, panic));
  } else if (f > 0.24 || surprised) {
    const k = surprised ? 0.6 : (f - 0.24) / 0.48;
    c.beginPath();
    c.ellipse(0, 0.42, mix(0.1, 0.24, k), mix(0.12, 0.33, k), 0, 0, 7);
    c.fillStyle = MOUTH;
    c.fill();
    c.lineWidth = 0.04;
    c.strokeStyle = INK;
    c.stroke();
  } else if (s > 0.3) {
    // A crooked, unconvinced mouth.
    c.beginPath();
    c.moveTo(-0.2, 0.4);
    c.lineTo(-0.07, 0.33);
    c.lineTo(0.06, 0.41);
    c.lineTo(0.2, 0.33);
    c.lineWidth = 0.075;
    c.strokeStyle = colors.line;
    c.stroke();
  } else if (isStriker) {
    c.beginPath();
    c.moveTo(-0.26, 0.26);
    c.quadraticCurveTo(0, 0.32, 0.26, 0.26);
    c.quadraticCurveTo(0.18, 0.54, 0, 0.54);
    c.quadraticCurveTo(-0.18, 0.54, -0.26, 0.26);
    c.fillStyle = '#fff';
    c.fill();
    c.lineWidth = 0.04;
    c.strokeStyle = '#0b5f57';
    c.stroke();
  } else {
    smile(c, 0.34, 0.26, 0.2, colors.line);
  }
  if (f > 0.4) sweat(c, 0.82, -0.5 + ((ch.time * 0.5) % 0.3) * f, 0.17 * Math.min(1, (f - 0.4) * 5));
  if (f > 0.75) sweat(c, -0.84, -0.42 + ((ch.time * 0.8 + 0.4) % 0.35), 0.15 * Math.min(1, (f - 0.75) * 8));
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

function relieved(c: CanvasRenderingContext2D, ch: Character, colors: FaceColors): void {
  closedEyes(c, -0.12, 0.24, colors.line);
  // A toothy grin.
  c.beginPath();
  c.moveTo(-0.36, 0.22);
  c.lineTo(0.36, 0.22);
  c.quadraticCurveTo(0.3, 0.55, 0, 0.55);
  c.quadraticCurveTo(-0.3, 0.55, -0.36, 0.22);
  c.fillStyle = '#fff';
  c.fill();
  c.lineWidth = 0.055;
  c.strokeStyle = INK;
  c.stroke();
  c.beginPath();
  c.moveTo(-0.33, 0.37);
  c.lineTo(0.33, 0.37);
  c.moveTo(0, 0.22);
  c.lineTo(0, 0.54);
  c.lineWidth = 0.035;
  c.stroke();
  // A little hand wiping the forehead.
  const x = Math.sin(ch.time * 9) * 0.35;
  c.beginPath();
  c.ellipse(x, -0.62, 0.2, 0.14, 0, 0, 7);
  c.fillStyle = '#ffd3a8';
  c.fill();
  c.lineWidth = 0.05;
  c.strokeStyle = INK;
  c.stroke();
  sweat(c, 0.86, -0.4 + ((ch.time * 1.2) % 0.5), 0.15);
}

function sad(c: CanvasRenderingContext2D, ch: Character, colors: FaceColors): void {
  eye(c, -0.33, -0.12, 0.27, 0.13, { x: 0, y: 0.5 }, 1);
  eye(c, 0.33, -0.12, 0.27, 0.13, { x: 0, y: 0.5 }, 1);
  brow(c, -0.36, -0.52, -0.09, colors.line);
  brow(c, 0.36, -0.52, 0.09, colors.line);
  smile(c, 0.5, 0.22, -0.18, colors.line);
  sweat(c, 0.5, 0.2 + ((ch.time * 0.8) % 0.4), 0.12);
}
