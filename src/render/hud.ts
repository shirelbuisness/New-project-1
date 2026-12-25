// Level number in its segmented ring, the short line, stars and shots left.
import type { Layout } from './layout.ts';

const SEGMENTS = ['#ffb000', '#19e0c4', '#ff3d81', '#7ee04a', '#ffb000', '#19e0c4', '#ff3d81', '#7ee04a', '#ffb000', '#19e0c4'];

export interface HudState {
  label: string;
  line: string;
  /** 0 to 1, how much of the level is done. */
  progress: number;
  /** Stars lit, 0 to 3. */
  stars: number;
  /** Infinity hides the shot counter. */
  shotsLeft: number;
  shotsTotal: number;
  hideStars?: boolean;
  /** Hearts left of three; null shows none. */
  hearts?: number | null;
}

export function drawHud(c: CanvasRenderingContext2D, l: Layout, s: HudState): void {
  c.save();
  c.translate(l.centerX, l.ringY);
  c.scale(l.k, l.k);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = 'rgba(10,8,30,0.4)';
  c.beginPath(); c.arc(0, 6, 63, 0, 7); c.fill();
  c.fillStyle = '#2a0f2e';
  c.beginPath(); c.arc(0, 0, 63, 0, 7); c.fill();
  c.lineWidth = 11;
  c.lineCap = 'round';
  const lit = s.progress * SEGMENTS.length;
  for (let i = 0; i < SEGMENTS.length; i++) {
    const a = -Math.PI / 2 + ((i + 0.5) / SEGMENTS.length) * Math.PI * 2;
    c.strokeStyle = i < lit - 0.01 ? SEGMENTS[i] : '#5b3a6e';
    c.beginPath(); c.arc(0, 0, 52, a - 0.17, a + 0.17); c.stroke();
  }
  c.fillStyle = '#fff';
  c.font = `800 ${s.label.length > 2 ? 28 : 62}px "Baloo 2"`;
  c.fillText(s.label, 0, 5);

  c.font = '800 19px "Baloo 2"';
  const w = Math.max(120, c.measureText(s.line).width + 36);
  c.fillStyle = '#ffb000';
  c.beginPath(); c.roundRect(-w / 2, 52, w, 31, 10); c.fill();
  c.lineWidth = 3; c.strokeStyle = '#2a0f2e'; c.stroke();
  c.fillStyle = '#2a0f2e';
  c.fillText(s.line, 0, 69);
  c.restore();

  c.save();
  c.translate(l.centerX, l.starsY);
  c.scale(l.k, l.k);
  for (let i = 0; i < 3 && !s.hideStars; i++) {
    c.save();
    c.translate((i - 1) * 52, 0);
    starPath(c, 19);
    c.fillStyle = i < s.stars ? '#ffc61a' : 'rgba(255,255,255,0.16)';
    c.fill();
    c.lineWidth = 3;
    c.lineJoin = 'round';
    c.strokeStyle = '#2a0f2e';
    c.stroke();
    c.restore();
  }
  for (let i = 0; s.hearts != null && i < 3; i++) {
    c.save();
    c.translate(-166 + i * 27, 0);
    const heart = new Path2D('M 0 11 C -20 -2 -9 -18 0 -6 C 9 -18 20 -2 0 11 Z');
    c.fillStyle = i < s.hearts ? '#ff3d6e' : 'rgba(255,255,255,0.16)';
    c.fill(heart);
    c.lineWidth = 3;
    c.lineJoin = 'round';
    c.strokeStyle = '#2a0f2e';
    c.stroke(heart);
    c.restore();
  }
  if (Number.isFinite(s.shotsLeft)) {
    // One little striker per shot left.
    const gap = 21, x0 = (-(s.shotsTotal - 1) * gap) / 2;
    for (let i = 0; i < s.shotsTotal; i++) {
      const on = i < s.shotsLeft;
      c.globalAlpha = on ? 1 : 0.35;
      c.fillStyle = on ? '#0b766c' : '#2a0f2e';
      c.beginPath(); c.arc(x0 + i * gap, 37, 7.5, 0, 7); c.fill();
      if (on) { c.fillStyle = '#1fd1c0'; c.beginPath(); c.arc(x0 + i * gap, 34.5, 7.5, 0, 7); c.fill(); }
    }
    c.globalAlpha = 1;
  }
  c.restore();
}

export function starPath(c: CanvasRenderingContext2D, r: number): void {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.46 : r;
    c.lineTo(Math.cos(a) * q, Math.sin(a) * q);
  }
  c.closePath();
}
