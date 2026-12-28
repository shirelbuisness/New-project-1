// One geometric pattern per world. Each point colours one more piece.
import { RANGOLI_POINTS } from '../rules/streaks.ts';

const PALETTES = [
  ['#ffd23f', '#ff3b30', '#1fd1c0'],
  ['#1fd1c0', '#ff2f92', '#ffd23f'],
  ['#ff7a2f', '#ffd23f', '#ff2f92'],
  ['#6ab8ff', '#ffffff', '#1fd1c0'],
];

/** Draws into a square of the given size. Empty pieces stay as outlines. */
export function drawRangoli(c: CanvasRenderingContext2D, size: number, world: number, points: number): void {
  c.clearRect(0, 0, size, size);
  c.save();
  c.translate(size / 2, size / 2);
  c.scale(size / 210, size / 210);
  c.lineJoin = 'round';
  // Three rings of five pieces: from the outside in, so it closes like a flower.
  for (let i = RANGOLI_POINTS - 1; i >= 0; i--) {
    const ring = Math.floor(i / 5);
    const on = i < points;
    c.save();
    c.rotate(((i % 5) / 5) * Math.PI * 2 + (ring % 2 ? Math.PI / 5 : 0));
    c.beginPath();
    petal(c, world, ring);
    c.fillStyle = on ? PALETTES[world % PALETTES.length][ring] : 'rgba(61,18,89,0.35)';
    c.fill();
    c.lineWidth = 2.5;
    c.strokeStyle = on ? '#ffffff' : 'rgba(255,255,255,0.4)';
    if (!on) c.setLineDash([4, 5]);
    c.stroke();
    c.restore();
  }
  c.beginPath(); c.arc(0, 0, 11, 0, 7);
  c.fillStyle = points >= RANGOLI_POINTS ? '#ffd23f' : '#fff';
  c.fill();
  c.restore();
}

function petal(c: CanvasRenderingContext2D, world: number, ring: number): void {
  const far = [54, 78, 100][ring], near = [10, 40, 62][ring], w = [20, 24, 30][ring];
  const mid = (far + near) / 2;
  world %= 4;
  if (world === 0) { // rounded lotus petals
    c.moveTo(0, -near); c.bezierCurveTo(w, -mid, w * 0.8, -far + 6, 0, -far); c.bezierCurveTo(-w * 0.8, -far + 6, -w, -mid, 0, -near);
  } else if (world === 1) { // circles, like a roundabout
    c.arc(0, -mid, (far - near) / 2.1, 0, 7);
  } else if (world === 2) { // diamonds, like market cloth
    c.moveTo(0, -near); c.lineTo(w * 0.8, -mid); c.lineTo(0, -far); c.lineTo(-w * 0.8, -mid); c.closePath();
  } else { // rain drops
    c.moveTo(0, -far); c.bezierCurveTo(w * 0.35, -mid - 6, w * 0.8, -near - 2, 0, -near); c.bezierCurveTo(-w * 0.8, -near - 2, -w * 0.35, -mid - 6, 0, -far);
  }
}
