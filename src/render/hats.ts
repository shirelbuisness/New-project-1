// Hats the striker can wear. One is unlocked by finishing each world.
export type HatName = 'party' | 'shades' | 'straw' | 'umbrella';

/** Drawn on top of a disc of radius 1 whose face is centred on (0,0). */
export function drawHat(c: CanvasRenderingContext2D, hat: HatName): void {
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.lineWidth = 0.055;
  c.strokeStyle = '#3d1259';
  if (hat === 'party') {
    c.beginPath();
    c.moveTo(-0.42, -0.86); c.lineTo(0, -1.72); c.lineTo(0.42, -0.86);
    c.quadraticCurveTo(0, -0.72, -0.42, -0.86);
    c.fillStyle = '#ff4f9a'; c.fill(); c.stroke();
    c.fillStyle = '#ffd23f';
    for (const [x, y] of [[-0.14, -1.02], [0.13, -1.1], [0, -1.36]]) { c.beginPath(); c.arc(x, y, 0.075, 0, 7); c.fill(); }
    c.beginPath(); c.arc(0, -1.74, 0.13, 0, 7); c.fill(); c.stroke();
  } else if (hat === 'shades') {
    c.fillStyle = '#1c1024';
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(s * 0.05, -0.42); c.lineTo(s * 0.74, -0.46);
      c.quadraticCurveTo(s * 0.74, 0.1, s * 0.4, 0.1);
      c.quadraticCurveTo(s * 0.08, 0.1, s * 0.05, -0.42);
      c.fill();
    }
    c.fillRect(-0.12, -0.42, 0.24, 0.1);
    c.strokeStyle = 'rgba(255,255,255,0.65)';
    c.beginPath(); c.moveTo(-0.5, -0.3); c.lineTo(-0.38, -0.12); c.moveTo(0.26, -0.3); c.lineTo(0.38, -0.12); c.stroke();
  } else if (hat === 'straw') {
    c.fillStyle = '#ffd36b';
    c.beginPath(); c.ellipse(0, -0.8, 1.0, 0.24, 0, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-0.5, -0.84); c.quadraticCurveTo(-0.44, -1.4, 0, -1.4);
    c.quadraticCurveTo(0.44, -1.4, 0.5, -0.84); c.quadraticCurveTo(0, -0.7, -0.5, -0.84); c.fill(); c.stroke();
    c.lineWidth = 0.13; c.strokeStyle = '#e0352b';
    c.beginPath(); c.moveTo(-0.46, -0.94); c.quadraticCurveTo(0, -0.8, 0.46, -0.94); c.stroke();
  } else {
    c.lineWidth = 0.07;
    c.beginPath(); c.moveTo(0, -0.85); c.lineTo(0, -1.5); c.stroke();
    const colors = ['#ff4f9a', '#ffd23f', '#6a8bff', '#ff4f9a'];
    for (let i = 0; i < 4; i++) {
      c.beginPath(); c.moveTo(0, -1.72);
      c.quadraticCurveTo(-0.84 + i * 0.42, -1.7, -0.84 + i * 0.42, -1.12);
      c.quadraticCurveTo(-0.63 + i * 0.42, -1.26, -0.42 + i * 0.42, -1.12);
      c.quadraticCurveTo(-0.42 + i * 0.42, -1.7, 0, -1.72);
      c.fillStyle = colors[i]; c.fill(); c.stroke();
    }
  }
  c.restore();
}

/** One small accessory per character. */
export type Gear = 'tuft' | 'band' | 'quiff' | 'flower';

/** Vikas's sunglasses. `lift` 0 = on the eyes, 1 = pushed up to the forehead in shock. */
function shades(c: CanvasRenderingContext2D, lift: number): void {
  c.save();
  c.translate(0, -0.14 - 0.52 * lift);
  c.rotate(-0.12 * lift);
  c.strokeStyle = '#ffc61a';
  c.lineWidth = 0.08;
  c.beginPath();
  c.moveTo(-0.9, -0.1); c.lineTo(0.9, -0.1);
  c.stroke();
  for (const x of [-0.37, 0.37]) {
    c.beginPath();
    c.ellipse(x, 0, 0.37, 0.31, 0, 0, 7);
    c.fillStyle = '#171020';
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(x - 0.17, 0.06); c.lineTo(x + 0.03, -0.12);
    c.strokeStyle = 'rgba(255,255,255,0.75)';
    c.stroke();
    c.strokeStyle = '#ffc61a';
  }
  c.restore();
}

function stroke(c: CanvasRenderingContext2D, d: string, color: string, width: number, fill?: string): void {
  const p = new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke(p);
}

/** What makes each friend look like themselves, on top of the face. */
function extras(c: CanvasRenderingContext2D, gear: Gear, fear: number, time: number): void {
  const calm = fear < 0.24;
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  if (gear === 'tuft') { // Rahul: nerdy glasses, worried brows, a collar and tie
    for (const x of [-0.34, 0.34]) stroke(c, `M ${x - 0.33} -0.15 a 0.33 0.33 0 1 0 0.66 0 a 0.33 0.33 0 1 0 -0.66 0`, '#2a0f2e', 0.065);
    stroke(c, 'M -0.02 -0.2 Q 0 -0.26 0.02 -0.2', '#2a0f2e', 0.065);
    if (calm) stroke(c, 'M -0.6 -0.54 L -0.18 -0.68 M 0.6 -0.54 L 0.18 -0.68', '#2a0f2e', 0.09);
    stroke(c, 'M -0.44 0.82 L 0 0.76 L -0.14 1.04 Z M 0.44 0.82 L 0 0.76 L 0.14 1.04 Z', '#2a0f2e', 0.05, '#ffffff');
    stroke(c, 'M -0.1 0.78 L 0.1 0.78 L 0.07 0.9 L 0.17 1.18 L 0 1.34 L -0.17 1.18 L -0.07 0.9 Z', '#2a0f2e', 0.055, '#ffd23f');
    stroke(c, 'M -0.1 1.04 L 0.1 0.96 M -0.13 1.18 L 0.12 1.09', '#2f6bff', 0.055);
  } else if (gear === 'band') { // Neha: angry brows, a plaster and a fang
    if (calm) {
      stroke(c, 'M -0.62 -0.56 L -0.12 -0.36 M 0.62 -0.56 L 0.12 -0.36', '#2a0f2e', 0.12);
      stroke(c, 'M 0.07 0.44 L 0.19 0.43 L 0.14 0.6 Z', '#2a0f2e', 0.03, '#ffffff');
    }
    c.save();
    c.translate(-0.62, 0.3);
    c.rotate(-0.5);
    stroke(c, 'M -0.22 -0.09 L 0.22 -0.09 Q 0.3 0 0.22 0.09 L -0.22 0.09 Q -0.3 0 -0.22 -0.09 Z', '#8a4a20', 0.04, '#ffd3a0');
    stroke(c, 'M -0.07 -0.09 L -0.07 0.09 M 0.07 -0.09 L 0.07 0.09', '#8a4a20', 0.03);
    c.restore();
  } else if (gear === 'quiff') { // Vikas: a magnificent moustache and a bow tie
    stroke(c, 'M 0 0.22 C -0.2 0.1 -0.44 0.46 -0.78 0.14 C -0.7 0.62 -0.2 0.52 0 0.34 C 0.2 0.52 0.7 0.62 0.78 0.14 C 0.44 0.46 0.2 0.1 0 0.22 Z', '#2a0f2e', 0.05, '#2a0f2e');
    stroke(c, 'M 0 0.94 L -0.4 0.76 L -0.4 1.14 Z M 0 0.94 L 0.4 0.76 L 0.4 1.14 Z', '#2a0f2e', 0.06, '#e3124a');
    stroke(c, 'M -0.09 0.86 L 0.09 0.86 L 0.09 1.02 L -0.09 1.02 Z', '#2a0f2e', 0.055, '#ff5a7f');
  } else if (calm) { // Sneha: nodding off, with a snore bubble
    const puff = 0.11 + 0.08 * (0.5 + 0.5 * Math.sin(time * 2.2));
    c.beginPath();
    c.arc(0.42 + puff * 0.5, 0.44, puff, 0, 7);
    c.fillStyle = 'rgba(200,240,255,0.85)';
    c.fill();
    c.strokeStyle = '#1577ad';
    c.lineWidth = 0.035;
    c.stroke();
  }
  c.restore();
}

export function drawGear(c: CanvasRenderingContext2D, gear: Gear, fear = 0, time = 0): void {
  extras(c, gear, fear, time);
  if (gear === 'quiff') shades(c, Math.max(0, Math.min(1, (fear - 0.15) * 4)));
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.strokeStyle = '#2a0f2e';
  c.lineWidth = 0.09;
  if (gear === 'tuft') { // Rahul: three nervous hairs
    c.lineWidth = 0.15;
    for (const [x, h] of [[-0.24, -1.4], [0, -1.58], [0.24, -1.38]]) {
      c.beginPath(); c.moveTo(x * 0.5, -0.92); c.quadraticCurveTo(x * 0.6, -1.3, x * 1.5, h); c.stroke();
    }
  } else if (gear === 'band') { // Neha: a fighter's headband
    c.fillStyle = '#2fbf71';
    c.beginPath(); c.moveTo(-0.93, -0.5); c.quadraticCurveTo(0, -1.08, 0.93, -0.5);
    c.lineTo(0.82, -0.72); c.quadraticCurveTo(0, -1.34, -0.82, -0.72); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(0.9, -0.62); c.lineTo(1.34, -0.82); c.lineTo(1.18, -0.48); c.closePath(); c.fill(); c.stroke();
  } else if (gear === 'quiff') { // Vikas: very proud hair
    c.fillStyle = '#ffb000';
    c.beginPath(); c.moveTo(-0.6, -0.78); c.bezierCurveTo(-0.8, -1.55, 0.1, -1.7, 0.75, -1.45);
    c.bezierCurveTo(0.4, -1.3, 0.72, -1.05, 0.55, -0.82); c.quadraticCurveTo(0, -1.0, -0.6, -0.78); c.fill(); c.stroke();
  } else { // Sneha: a big flower that has slipped over one side
    c.translate(0.56, -0.78);
    c.rotate(0.3);
    c.fillStyle = '#2fbf71';
    c.beginPath(); c.ellipse(-0.36, 0.14, 0.3, 0.13, -0.5, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#ffb000';
    for (let i = 0; i < 6; i++) {
      c.save();
      c.rotate((i * Math.PI) / 3);
      c.beginPath(); c.ellipse(0, -0.27, 0.17, 0.25, 0, 0, 7); c.fill(); c.stroke();
      c.restore();
    }
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(0, 0, 0.17, 0, 7); c.fill(); c.stroke();
  }
  c.restore();
}
