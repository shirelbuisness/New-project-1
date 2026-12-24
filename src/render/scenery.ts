// Everything that stands still: sky, sun rays, board, pockets, crates and
// puddles. Painted once per level into one image, then copied every frame.
import { POCKET_R } from '../physics/constants.ts';
import type { Arena, BoardShape, Crate, Puddle } from '../physics/world.ts';
import type { BoardDef } from '../levels/boards.ts';
import type { Layout } from './layout.ts';

export function paintScenery(l: Layout, arena: Arena, board: BoardDef, sky: [string, string, string]): HTMLCanvasElement {
  const img = document.createElement('canvas');
  img.width = Math.round(l.w * l.dpr);
  img.height = Math.round(l.h * l.dpr);
  const c = img.getContext('2d')!;
  c.scale(l.dpr, l.dpr);
  paintSky(c, l, sky);

  c.translate(l.boardX, l.boardY);
  c.scale(l.unit, l.unit);
  c.lineJoin = 'round';
  // Drop shadow, outer frame, inner frame, playing surface.
  c.save();
  c.translate(0, 20);
  frame(c, arena.shape, 54, '#3d1259');
  c.restore();
  frame(c, arena.shape, 54, '#6b3a1c');
  frame(c, arena.shape, 32, '#4b2a16');
  frame(c, arena.shape, 0, '#ffd999');

  c.save();
  boardPath(c, arena.shape);
  c.clip();
  for (const p of arena.puddles) puddle(c, p);
  c.strokeStyle = '#c47a3a';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(180, 240, 78, 0, 7);
  c.stroke();
  const { y, x1, x2 } = board.baseline;
  c.beginPath();
  c.moveTo(x1, y);
  c.lineTo(x2, y);
  c.stroke();
  c.fillStyle = '#e0352b';
  for (const x of [x1, x2]) { c.beginPath(); c.arc(x, y, 8.5, 0, 7); c.fill(); }
  c.restore();

  for (const p of arena.pockets) {
    c.beginPath(); c.arc(p.x, p.y, POCKET_R + 9, 0, 7); c.fillStyle = '#ffc21a'; c.fill();
    c.beginPath(); c.arc(p.x, p.y, POCKET_R + 5, 0, 7); c.fillStyle = '#1c120b'; c.fill();
  }
  for (const crate of arena.crates) drawCrate(c, crate);
  return img;
}

function paintSky(c: CanvasRenderingContext2D, l: Layout, sky: [string, string, string]): void {
  const g = c.createLinearGradient(0, 0, 0, l.h);
  g.addColorStop(0, sky[0]);
  g.addColorStop(0.55, sky[1]);
  g.addColorStop(1, sky[2]);
  c.fillStyle = g;
  c.fillRect(0, 0, l.w, l.h);
  c.save();
  c.translate(l.centerX, l.boardY + 240 * l.unit);
  c.fillStyle = 'rgba(255,255,255,0.055)';
  const far = l.w + l.h;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.1;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(Math.cos(a) * far, Math.sin(a) * far);
    c.lineTo(Math.cos(a + 0.24) * far, Math.sin(a + 0.24) * far);
    c.fill();
  }
  c.restore();
}

function boardPath(c: CanvasRenderingContext2D, shape: BoardShape): void {
  c.beginPath();
  if (shape.type === 'circle') c.arc(shape.x, shape.y, shape.r, 0, 7);
  else shape.points.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
  c.closePath();
}

/** The board shape grown by width/2 on every side, with round corners. */
function frame(c: CanvasRenderingContext2D, shape: BoardShape, width: number, color: string): void {
  boardPath(c, shape);
  c.fillStyle = color;
  c.fill();
  if (width > 0) { c.lineWidth = width; c.strokeStyle = color; c.stroke(); }
}

function drawCrate(c: CanvasRenderingContext2D, b: Crate): void {
  c.save();
  c.translate(b.x, b.y);
  c.fillStyle = 'rgba(70,35,10,0.26)';
  c.fillRect(5, 8, b.w, b.h);
  c.fillStyle = '#7a4418';
  c.fillRect(0, 0, b.w, b.h);
  c.fillStyle = '#d18a3d';
  c.fillRect(0, -7, b.w, b.h);
  const planks = Math.max(2, Math.round(Math.max(b.w, b.h) / 16));
  c.strokeStyle = '#a5642a';
  c.lineWidth = 2;
  c.beginPath();
  for (let i = 1; i < planks; i++) {
    if (b.w >= b.h) { c.moveTo((b.w * i) / planks, -7); c.lineTo((b.w * i) / planks, b.h - 7); }
    else { c.moveTo(0, -7 + (b.h * i) / planks); c.lineTo(b.w, -7 + (b.h * i) / planks); }
  }
  c.stroke();
  c.strokeStyle = '#8b5020';
  c.lineWidth = 4;
  c.strokeRect(2, -5, b.w - 4, b.h - 4);
  c.fillStyle = '#ffd999';
  for (const [x, y] of [[6, -1], [b.w - 6, -1], [6, b.h - 11], [b.w - 6, b.h - 11]]) {
    c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill();
  }
  c.restore();
}

function puddle(c: CanvasRenderingContext2D, p: Puddle): void {
  c.fillStyle = 'rgba(64,150,220,0.55)';
  c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
  c.fillStyle = 'rgba(120,200,250,0.6)';
  c.beginPath(); c.arc(p.x, p.y, p.r * 0.86, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.75)';
  c.lineWidth = 3;
  c.lineCap = 'round';
  c.beginPath(); c.arc(p.x, p.y, p.r * 0.68, 3.6, 4.7); c.stroke();
  c.beginPath(); c.arc(p.x, p.y, p.r * 0.42, 3.7, 4.4); c.stroke();
}
