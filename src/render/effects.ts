// Short-lived effects: confetti, rings, trails, big words and speech bubbles.
// All positions are in board units.
const CONFETTI = ['#ffb000', '#ff7a00', '#19e0c4', '#ff3d81', '#ffffff'];
const MAX_BITS = 90;
const BUBBLE_SECONDS = 1.9;

interface Bit { x: number; y: number; vx: number; vy: number; a: number; va: number; life: number; color: string }
interface Ring { x: number; y: number; age: number; gold: boolean }
interface Word { text: string; x: number; y: number; age: number; life: number; size: number; color: string }
interface Bubble { text: string; x: number; y: number; age: number }
interface Trail { x: number; y: number; age: number; color: string; r: number }
interface Zed { x: number; y: number; age: number }

export class Effects {
  private bits: Bit[] = [];
  private rings: Ring[] = [];
  private words: Word[] = [];
  private bubbles: Bubble[] = [];
  private trails: Trail[] = [];
  private zeds: Zed[] = [];

  clear(): void {
    this.bits = []; this.rings = []; this.words = []; this.bubbles = []; this.trails = []; this.zeds = [];
  }

  burst(x: number, y: number, count = 26): void {
    this.rings.push({ x, y, age: 0, gold: false }, { x, y, age: -0.07, gold: true });
    for (let i = 0; i < count && this.bits.length < MAX_BITS; i++) {
      const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 230;
      this.bits.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, a, va: Math.random() * 16 - 8,
        life: 0.7 + Math.random() * 0.6, color: CONFETTI[i % CONFETTI.length],
      });
    }
  }

  word(text: string, y = 118, size = 66, color = '#ff3b30', life = 1): void {
    this.words = [{ text, x: 180, y, age: 0, life, size, color }];
  }

  bubble(text: string, x: number, y: number): void { this.bubbles = []; this.bubbles.push({ text, x, y, age: 0 }); }
  trail(x: number, y: number, r: number, color: string): void {
    if (this.trails.length < 70) this.trails.push({ x, y, r, color, age: 0 });
  }
  zed(x: number, y: number): void { this.zeds.push({ x, y, age: 0 }); }

  update(dt: number): void {
    for (const b of this.bits) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 420 * dt; b.vx *= 1 - 1.6 * dt; b.a += b.va * dt; b.life -= dt;
    }
    this.bits = this.bits.filter((b) => b.life > 0);
    for (const list of [this.rings, this.words, this.bubbles, this.trails, this.zeds]) for (const e of list) e.age += dt;
    this.rings = this.rings.filter((r) => r.age < 0.55);
    this.words = this.words.filter((w) => w.age < w.life);
    this.bubbles = this.bubbles.filter((b) => b.age < BUBBLE_SECONDS);
    this.trails = this.trails.filter((t) => t.age < 0.22);
    this.zeds = this.zeds.filter((z) => z.age < 1.6);
  }

  drawUnder(c: CanvasRenderingContext2D): void {
    for (const t of this.trails) {
      c.globalAlpha = 0.28 * (1 - t.age / 0.22);
      c.fillStyle = t.color;
      c.beginPath(); c.arc(t.x, t.y, t.r * (1 - t.age * 2), 0, 7); c.fill();
    }
    c.globalAlpha = 1;
  }

  drawOver(c: CanvasRenderingContext2D): void {
    for (const r of this.rings) {
      if (r.age < 0) continue;
      const k = r.age / 0.55;
      c.globalAlpha = 1 - k;
      c.lineWidth = (r.gold ? 5 : 9) * (1 - k * 0.6);
      c.strokeStyle = r.gold ? '#ffc21a' : '#ffffff';
      c.beginPath(); c.arc(r.x, r.y, 24 + 52 * Math.sqrt(k), 0, 7); c.stroke();
    }
    for (const b of this.bits) {
      c.save();
      c.globalAlpha = Math.min(1, b.life * 3);
      c.translate(b.x, b.y);
      c.rotate(b.a);
      c.fillStyle = b.color;
      c.fillRect(-3, -5, 6, 10);
      c.restore();
    }
    c.globalAlpha = 1;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    for (const z of this.zeds) {
      const k = z.age / 1.6;
      c.globalAlpha = 1 - k;
      c.fillStyle = '#4a1a86';
      c.font = `800 ${12 + k * 10}px "Baloo 2"`;
      c.fillText('z', z.x + 12 + Math.sin(z.age * 5) * 4, z.y - 18 - k * 26);
    }
    c.globalAlpha = 1;
    for (const b of this.bubbles) drawBubble(c, b);
    for (const w of this.words) {
      const pop = Math.min(1, w.age / 0.16);
      const size = 0.4 + 0.6 * pop + 0.18 * Math.sin(pop * Math.PI);
      c.save();
      c.globalAlpha = Math.min(1, (w.life - w.age) * 6);
      c.translate(w.x, w.y);
      c.rotate(-0.05);
      c.scale(size, size);
      c.font = `800 ${w.size}px "Baloo 2"`;
      const wide = c.measureText(w.text).width;
      if (wide > 330) c.scale(330 / wide, 330 / wide);
      c.lineWidth = 15;
      c.strokeStyle = '#1c2f6b';
      c.strokeText(w.text, 0, 6);
      c.strokeStyle = '#ffffff';
      c.strokeText(w.text, 0, 0);
      c.fillStyle = w.color;
      c.fillText(w.text, 0, 0);
      c.restore();
    }
  }
}

function drawBubble(c: CanvasRenderingContext2D, b: Bubble): void {
  const pop = Math.min(1, b.age / 0.12);
  c.save();
  c.globalAlpha = Math.min(1, (BUBBLE_SECONDS - b.age) * 6);
  c.font = '800 17px "Baloo 2"';
  const w = c.measureText(b.text).width + 22;
  // Keep the bubble on the board.
  const x = Math.max(w / 2 - 10, Math.min(370 - w / 2, b.x));
  c.translate(b.x, b.y - 26);
  c.scale(pop, pop);
  c.fillStyle = '#fff';
  c.beginPath(); c.moveTo(-6, -8); c.lineTo(0, 4); c.lineTo(8, -8); c.fill();
  c.beginPath(); c.roundRect(x - b.x - w / 2, -34, w, 28, 14); c.fill();
  c.fillStyle = '#5a1ea6';
  c.fillText(b.text, x - b.x, -19);
  c.restore();
}
