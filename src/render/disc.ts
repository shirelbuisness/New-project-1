// The thick 3D toy discs. Bodies are painted once into small images and
// reused, so only the faces are drawn on every frame.
import type { Character } from '../characters/character.ts';
import { drawFace, type FaceColors } from './face.ts';
import { drawGear, drawHat, type Gear, type HatName } from './hats.ts';

export type Skin = 'white' | 'black' | 'queen' | 'striker';

const INK = '#2a0f2e';
// The queen is the only white disc, so she stands out. The two ordinary kinds
// are still called 'white' and 'black' in the level files (carrom's two sides).
const SKINS: Record<Skin, { top: string; side: string; shine: string; edge: string; face: FaceColors }> = {
  white: { top: '#ff4f8b', side: '#b3175a', shine: '#ffc9dc', edge: '#f23a7a', face: { line: '#2a0f2e', lid: '#f23a7a' } },
  black: { top: '#2f6bff', side: '#17389c', shine: '#b9ceff', edge: '#2457e0', face: { line: '#ffffff', lid: '#2457e0' } },
  queen: { top: '#fffaf0', side: '#e8a317', shine: '#ffffff', edge: '#ffefc4', face: { line: '#2a0f2e', lid: '#ffefc4' } },
  striker: { top: '#5fe04a', side: '#23862a', shine: '#e0ffd6', edge: '#4bcb3a', face: { line: '#0d4712', lid: '#4bcb3a' } },
};

/** Thickness of the disc and how high its face floats, relative to radius. */
export const THICK = 0.36;
const LIFT = 0.14;

const sprites = new Map<string, HTMLCanvasElement>();
export function clearDiscSprites(): void { sprites.clear(); }

function sprite(skin: Skin, r: number): HTMLCanvasElement {
  const key = `${skin}:${r.toFixed(1)}`;
  let img = sprites.get(key);
  if (img) return img;
  img = document.createElement('canvas');
  img.width = img.height = Math.ceil(r * 3);
  const c = img.getContext('2d')!;
  const s = SKINS[skin];
  c.translate(r * 1.5, r * 1.5);
  c.scale(r, r);
  const body = (grow: number, color: string): void => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(0, THICK - LIFT, 1 + grow, 0, Math.PI);
    c.arc(0, -LIFT, 1 + grow, Math.PI, 0);
    c.fill();
  };
  body(0.13, INK);
  body(0, s.side);
  c.translate(0, -LIFT);
  const g = c.createRadialGradient(-0.34, -0.46, 0.04, -0.1, -0.12, 1.12);
  g.addColorStop(0, s.shine);
  g.addColorStop(0.38, s.top);
  g.addColorStop(0.8, s.top);
  g.addColorStop(1, s.edge);
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, 1, 0, 7);
  c.fill();
  c.strokeStyle = 'rgba(42,15,46,0.4)';
  c.lineWidth = 0.05;
  c.stroke();
  if (skin === 'queen') {
    c.strokeStyle = '#ffb000';
    c.lineWidth = 0.11;
    c.beginPath();
    c.arc(0, 0, 0.88, 0, 7);
    c.stroke();
  }
  // The gloss highlight.
  c.fillStyle = 'rgba(255,255,255,0.5)';
  c.beginPath();
  c.ellipse(-0.42, -0.68, 0.24, 0.09, -0.55, 0, 7);
  c.fill();
  sprites.set(key, img);
  return img;
}

export function drawShadow(c: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  c.fillStyle = 'rgba(120,40,30,0.28)';
  c.beginPath();
  c.arc(x + r * 0.2, y + r * 0.42, r, 0, 7);
  c.fill();
}

export interface DiscPaint {
  skin: Skin;
  x: number; y: number; r: number;
  ch: Character;
  king?: boolean;
  hat?: HatName | null;
  spin?: number;
  /** The accessory that makes a character recognisable. */
  gear?: Gear | null;
  alpha?: number;
}

/** `spriteR` is the radius in real pixels used for the painted body. */
export function drawDisc(c: CanvasRenderingContext2D, p: DiscPaint, spriteR: number): void {
  const { ch, r } = p;
  c.save();
  c.globalAlpha = p.alpha ?? 1;
  const panic = Math.max(0, (ch.fear - 0.7) / 0.3);
  const shake = panic * r * 0.07;
  c.translate(p.x + Math.sin(ch.time * 71) * shake, p.y + Math.cos(ch.time * 83) * shake);
  if (p.spin) c.rotate(p.spin);
  if (Math.abs(ch.squash) > 0.004) {
    const a = Math.atan2(ch.squashDir.y, ch.squashDir.x);
    c.rotate(a);
    c.scale(1 - ch.squash, 1 + ch.squash * 0.7);
    c.rotate(-a);
  }
  if (ch.mood === 'laughing') c.translate(0, -Math.abs(Math.sin(ch.time * 17)) * r * 0.12);
  if (ch.mood === 'happy') c.translate(0, -Math.abs(Math.sin(ch.time * 9)) * r * 0.35);
  const img = sprite(p.skin, spriteR);
  c.drawImage(img, -r * 1.5, -r * 1.5, r * 3, r * 3);
  c.scale(r, r);
  c.translate(0, -LIFT);
  drawFace(c, ch, SKINS[p.skin].face, p.skin === 'striker');
  if (p.skin === 'queen' || p.king) crown(c, p.king ? 1.25 : 1);
  if (p.hat) drawHat(c, p.hat);
  if (p.gear) drawGear(c, p.gear);
  if (panic > 0.05) shiverLines(c, panic);
  c.restore();
}

function crown(c: CanvasRenderingContext2D, size: number): void {
  c.save();
  c.translate(0, -0.96);
  c.scale(size, size);
  c.beginPath();
  c.moveTo(-0.46, 0);
  c.lineTo(-0.5, -0.46);
  c.lineTo(-0.23, -0.2);
  c.lineTo(0, -0.62);
  c.lineTo(0.23, -0.2);
  c.lineTo(0.5, -0.46);
  c.lineTo(0.46, 0);
  c.closePath();
  c.fillStyle = '#ffc93c';
  c.fill();
  c.lineWidth = 0.06;
  c.lineJoin = 'round';
  c.strokeStyle = '#9a5a12';
  c.stroke();
  c.restore();
}

function shiverLines(c: CanvasRenderingContext2D, k: number): void {
  c.strokeStyle = `rgba(255,255,255,${Math.min(1, k * 1.5)})`;
  c.lineWidth = 0.09;
  c.lineCap = 'round';
  for (const s of [-1, 1]) {
    c.beginPath();
    c.arc(s * 0.95, 0.05, 0.42, s > 0 ? -0.6 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.6);
    c.stroke();
  }
}
