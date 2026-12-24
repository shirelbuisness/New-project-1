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
