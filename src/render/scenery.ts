// Everything that stands still: sky, sun rays, board, pockets, crates and
// puddles. Painted once per level into one image, then copied every frame.
import { POCKET_R } from '../physics/constants.ts';
import type { Arena, BoardShape, Crate, Puddle } from '../physics/world.ts';
import type { BoardDef } from '../levels/boards.ts';
import type { Layout } from './layout.ts';

const INK = '#2a0f2e';

export function paintScenery(l: Layout, arena: Arena, board: BoardDef, sky: [string, string, string]): HTMLCanvasElement {
  const img = document.createElement('canvas');
  img.width = Math.round(l.w * l.dpr);
  img.height = Math.round(l.h * l.dpr);
  const c = img.getContext('2d')!;
  c.scale(l.dpr, l.dpr);
  paintSky(c, l, sky);

  paintGarland(c, l);

  c.translate(l.boardX, l.boardY);
  c.scale(l.unit, l.unit);
  c.lineJoin = 'round';
  // Painted toy frame: ink outline, marigold trim with beads, rani-pink body.
  c.save();
  c.translate(0, 18);
  frame(c, arena.shape, 56, 'rgba(10,8,30,0.45)');
  c.restore();
  frame(c, arena.shape, 56, INK);
  frame(c, arena.shape, 48, '#ffb000');
  frame(c, arena.shape, 34, '#e8246f');
  frame(c, arena.shape, 12, INK);
  frame(c, arena.shape, 5, '#1fc7a6');
  frame(c, arena.shape, 0, '#ffe3ab');
  beads(c, arena.shape);

  c.save();
  boardPath(c, arena.shape);
  c.clip();
  const glow = c.createRadialGradient(180, 220, 30, 180, 240, 330);
  glow.addColorStop(0, '#fff0c9');
  glow.addColorStop(1, '#ffcf7d');
  c.fillStyle = glow;
  c.fillRect(-40, -40, 440, 560);
  for (const p of arena.puddles) puddle(c, p);
  mandala(c, 180, 240);
  c.strokeStyle = '#c4562f';
  c.lineWidth = 3;
  const { y, x1, x2 } = board.baseline;
  c.beginPath();
  c.moveTo(x1, y);
  c.lineTo(x2, y);
  c.stroke();
  c.fillStyle = '#e8246f';
  for (const x of [x1, x2]) { c.beginPath(); c.arc(x, y, 8.5, 0, 7); c.fill(); }
  c.restore();

  for (const p of arena.pockets) {
    disc(c, p.x, p.y, POCKET_R + 11, INK);
    disc(c, p.x, p.y, POCKET_R + 9, '#ffb000');
    disc(c, p.x, p.y, POCKET_R + 4, INK);
    const hole = c.createRadialGradient(p.x, p.y - 7, 3, p.x, p.y, POCKET_R + 3);
    hole.addColorStop(0, '#05030a');
    hole.addColorStop(1, '#3a2150');
    disc(c, p.x, p.y, POCKET_R + 2, hole);
  }
  for (const crate of arena.crates) drawCrate(c, crate);
  for (const p of arena.bumpers) {
    disc(c, p.x, p.y + 4, p.r + 2, 'rgba(42,15,46,0.35)');
    disc(c, p.x, p.y, p.r + 2, INK);
    disc(c, p.x, p.y, p.r, '#19e0c4');
    disc(c, p.x, p.y, p.r * 0.66, INK);
    disc(c, p.x, p.y, p.r * 0.52, '#ff3d81');
    disc(c, p.x - p.r * 0.16, p.y - p.r * 0.18, p.r * 0.16, '#fff');
  }
  return img;
}

function paintSky(c: CanvasRenderingContext2D, l: Layout, sky: [string, string, string]): void {
  const g = c.createLinearGradient(0, 0, 0, l.h);
  g.addColorStop(0, sky[0]);
  g.addColorStop(0.55, sky[1]);
  g.addColorStop(1, sky[2]);
  c.fillStyle = g;
  c.fillRect(0, 0, l.w, l.h);
  // A quiet lattice, like a jaali screen.
  c.strokeStyle = 'rgba(255,255,255,0.07)';
  c.lineWidth = 1.5;
  const step = 46 * l.k;
  for (let y = 0, row = 0; y < l.h + step; y += step / 2, row++) {
    for (let x = row % 2 ? step / 2 : 0; x < l.w + step; x += step) {
      c.beginPath();
      c.arc(x, y, step / 2, 0, 7);
      c.stroke();
    }
  }
}

/** A marigold garland hung across the top of the screen. */
function paintGarland(c: CanvasRenderingContext2D, l: Layout): void {
  const k = l.k, span = l.w / 3;
  for (let i = 0; i < 3; i++) {
    for (let t = 0; t <= 1.001; t += 1 / 11) {
      const x = i * span + t * span;
      const y = -2 * k + Math.sin(t * Math.PI) * 15 * k;
      flower(c, x, y, 7.5 * k, Math.round(t * 11) % 2 ? '#ff7a00' : '#ffb000');
    }
    flower(c, i * span, 12 * k, 8 * k, '#e8246f');
    c.fillStyle = '#2fbf71';
    c.beginPath(); c.ellipse(i * span, 25 * k, 4 * k, 9 * k, 0, 0, 7); c.fill();
  }
}

function flower(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  c.fillStyle = color;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    c.beginPath(); c.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.52, 0, 7); c.fill();
  }
  disc(c, x, y, r * 0.45, '#ffd54a');
}

function disc(c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string | CanvasGradient): void {
  c.fillStyle = fill;
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
}

/** Small cream dots painted along the pink part of the frame. */
function beads(c: CanvasRenderingContext2D, shape: BoardShape): void {
  c.save();
  for (const p of outline(shape, 12.5, 24)) disc(c, p.x, p.y, 3.2, '#fff3d1');
  c.restore();
}

/** Points spaced along the board edge, pushed `out` units outwards. */
function outline(shape: BoardShape, out: number, gap: number): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  if (shape.type === 'circle') {
    const n = Math.round((2 * Math.PI * (shape.r + out)) / gap);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      pts.push({ x: shape.x + Math.cos(a) * (shape.r + out), y: shape.y + Math.sin(a) * (shape.r + out) });
    }
    return pts;
  }
  // Boards are listed clockwise on screen, so (dy, -dx) points outwards.
  shape.points.forEach((a, i) => {
    const b = shape.points[(i + 1) % shape.points.length];
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    const n = Math.round(len / gap);
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      pts.push({ x: a.x + dx * t + (dy / len) * out, y: a.y + dy * t - (dx / len) * out });
    }
  });
  return pts;
}

/** Painted flower in the middle of the board. */
function mandala(c: CanvasRenderingContext2D, x: number, y: number): void {
  c.save();
  c.translate(x, y);
  for (let i = 0; i < 12; i++) {
    c.rotate(Math.PI / 6);
    c.beginPath();
    c.moveTo(0, -30);
    c.bezierCurveTo(17, -46, 13, -66, 0, -76);
    c.bezierCurveTo(-13, -66, -17, -46, 0, -30);
    c.fillStyle = i % 2 ? 'rgba(232,36,111,0.16)' : 'rgba(31,199,166,0.2)';
    c.fill();
  }
  c.strokeStyle = 'rgba(196,86,47,0.55)';
  c.lineWidth = 2.5;
  for (const r of [28, 80]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
  disc(c, 0, 0, 11, 'rgba(255,176,0,0.55)');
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
