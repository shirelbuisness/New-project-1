// The thick 3D toy discs. Bodies are painted once into small images and
// reused, so only the faces are drawn on every frame.
import type { Character } from '../characters/character.ts';
import { drawFace, drawShout, type FaceColors } from './face.ts';
import { drawGear, drawHat, type Gear, type HatName } from './hats.ts';

export type Skin = 'white' | 'black' | 'queen' | 'striker';

const INK = '#2a0f2e';
// The queen is the only white disc, so she stands out. The two ordinary kinds
// are still called 'white' and 'black' in the level files (carrom's two sides).
// Each friend also has a colour of their own, so no two look alike.
const SKINS: Record<Skin | Gear, { top: string; side: string; shine: string; edge: string; face: FaceColors }> = {
  white: { top: '#ff4f8b', side: '#b3175a', shine: '#ffc9dc', edge: '#f23a7a', face: { line: '#2a0f2e', style: 'flat' } },
  black: { top: '#2f6bff', side: '#17389c', shine: '#b9ceff', edge: '#2457e0', face: { line: '#ffffff', style: 'smirk' } },
  queen: { top: '#fffaf0', side: '#e8a317', shine: '#ffffff', edge: '#ffefc4', face: { line: '#2a0f2e', style: 'french' } },
  sport: { top: '#19c3e6', side: '#0b7f99', shine: '#fff6e8', edge: '#12b0d0', face: { line: '#2a0f2e', style: 'smirk' } },
  cowboy: { top: '#f2a65a', side: '#b56a22', shine: '#fff6e8', edge: '#e89440', face: { line: '#2a0f2e', style: 'smirk' } },
  chef: { top: '#e63946', side: '#96121d', shine: '#fff6e8', edge: '#d62c39', face: { line: '#ffffff', style: 'smirk' } },
  pirate: { top: '#5a5f73', side: '#2c2f3d', shine: '#fff6e8', edge: '#4b4f61', face: { line: '#ffffff', style: 'smirk' } },
  quiff: { top: '#2f6bff', side: '#17389c', shine: '#fff6e8', edge: '#2457e0', face: { line: '#ffffff', style: 'smirk' } },
  grandpa: { top: '#a5713f', side: '#6b431f', shine: '#fff6e8', edge: '#946335', face: { line: '#2a0f2e', style: 'flat' } },
  rock: { top: '#6c5a8e', side: '#3d3057', shine: '#fff6e8', edge: '#5d4c7d', face: { line: '#ffffff', style: 'smirk' } },
  detective: { top: '#d9b07a', side: '#9a7343', shine: '#fff6e8', edge: '#c99f69', face: { line: '#2a0f2e', style: 'flat' } },
  wizard: { top: '#7d6cff', side: '#4535b0', shine: '#fff6e8', edge: '#6d5cf0', face: { line: '#ffffff', style: 'flat' } },
  clown: { top: '#ff5fa2', side: '#b92c6b', shine: '#fff6e8', edge: '#f04c92', face: { line: '#2a0f2e', style: 'smirk' } },
  ninja: { top: '#c81e3c', side: '#7a0c20', shine: '#fff6e8', edge: '#b51732', face: { line: '#ffffff', style: 'flat' } },
  diver: { top: '#2fd6a8', side: '#128a68', shine: '#fff6e8', edge: '#22c497', face: { line: '#2a0f2e', style: 'flat' } },
  band: { top: '#ff7a1a', side: '#b84a00', shine: '#fff6e8', edge: '#f56c08', face: { line: '#2a0f2e', style: 'flat' } },
  nerd: { top: '#8fd3ff', side: '#3d86b5', shine: '#fff6e8', edge: '#7cc6f5', face: { line: '#2a0f2e', style: 'flat' } },
  striker: { top: '#5fe04a', side: '#23862a', shine: '#e0ffd6', edge: '#4bcb3a', face: { line: '#0d4712', style: 'smirk' } },
};

/** Thickness of the disc and how high its face floats, relative to radius. */
export const THICK = 0.36;
const LIFT = 0.14;

const sprites = new Map<string, HTMLCanvasElement>();
export function clearDiscSprites(): void { sprites.clear(); }

/** A friend's own colour wins over the level's two sides. */
const tint = (skin: Skin, gear?: Gear | null): Skin | Gear => (gear && skin !== 'queen' ? gear : skin);
export const discColor = (skin: Skin, gear?: Gear | null): string => SKINS[tint(skin, gear)].top;

function sprite(skin: Skin | Gear, r: number): HTMLCanvasElement {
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
  const img = sprite(tint(p.skin, p.gear), spriteR);
  c.drawImage(img, -r * 1.5, -r * 1.5, r * 3, r * 3);
  c.scale(r, r);
  c.translate(0, -LIFT);
  const colors = SKINS[tint(p.skin, p.gear)].face;
  drawFace(c, ch, colors);
  if (p.skin === 'queen' || p.king) crown(c, p.king ? 1.25 : 1.2);
  if (p.hat) drawHat(c, p.hat);
  const busy = ch.mood === 'relieved' || ch.mood === 'laughing' || ch.mood === 'falling';
  if (p.gear) drawGear(c, p.gear, busy ? 1 : ch.fear, ch.time);
  drawShout(c, ch, colors);
  if (panic > 0.05) shiverLines(c, panic);
  c.restore();
}

function crown(c: CanvasRenderingContext2D, size: number): void {
  c.save();
  c.translate(0, -0.9);
  c.scale(size, size);
  c.lineJoin = 'round';
  const gold = c.createLinearGradient(0, -0.75, 0, 0.05);
  gold.addColorStop(0, '#fff3a6');
  gold.addColorStop(0.55, '#ffc31f');
  gold.addColorStop(1, '#d98a00');
  const dot = (x: number, y: number, r: number, fill: string): void => {
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); c.lineWidth = 0.035; c.stroke();
  };
  c.strokeStyle = '#6b3a00';
  c.lineWidth = 0.055;
  c.fillStyle = gold;
  // Five curved points, the middle one tallest.
  c.fill(new Path2D('M -0.54 -0.04 L -0.64 -0.46 Q -0.46 -0.24 -0.36 -0.26 Q -0.3 -0.36 -0.3 -0.6 Q -0.2 -0.3 -0.12 -0.3 Q -0.04 -0.44 0 -0.74 Q 0.04 -0.44 0.12 -0.3 Q 0.2 -0.3 0.3 -0.6 Q 0.3 -0.36 0.36 -0.26 Q 0.46 -0.24 0.64 -0.46 L 0.54 -0.04 Z'));
  c.stroke(new Path2D('M -0.54 -0.04 L -0.64 -0.46 Q -0.46 -0.24 -0.36 -0.26 Q -0.3 -0.36 -0.3 -0.6 Q -0.2 -0.3 -0.12 -0.3 Q -0.04 -0.44 0 -0.74 Q 0.04 -0.44 0.12 -0.3 Q 0.2 -0.3 0.3 -0.6 Q 0.3 -0.36 0.36 -0.26 Q 0.46 -0.24 0.64 -0.46 L 0.54 -0.04 Z'));
  // Jewelled band.
  const band = new Path2D('M -0.56 -0.1 Q 0 -0.22 0.56 -0.1 L 0.53 0.1 Q 0 -0.02 -0.53 0.1 Z');
  c.fill(band); c.stroke(band);
  for (const [x, y] of [[-0.64, -0.5], [-0.3, -0.64], [0, -0.79], [0.3, -0.64], [0.64, -0.5]]) dot(x, y, 0.075, '#ffffff');
  dot(0, -0.075, 0.09, '#e3124a');
  dot(-0.3, -0.04, 0.055, '#2f6bff');
  dot(0.3, -0.04, 0.055, '#2f6bff');
  dot(0, -0.38, 0.065, '#e3124a');
  dot(-0.025, -0.1, 0.025, '#ffffff');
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
