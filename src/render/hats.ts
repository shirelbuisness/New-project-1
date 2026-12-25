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
export type Gear =
  | 'sport' | 'cowboy' | 'chef' | 'pirate' | 'quiff' | 'grandpa'
  | 'rock' | 'detective' | 'wizard' | 'clown' | 'ninja' | 'diver'
  | 'band' | 'nerd';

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

function stroke(c: CanvasRenderingContext2D, d: string, color: string | null, width: number, fill?: string | null): void {
  const p = new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (!color) return;
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke(p);
}

const INK = '#2a0f2e';

/** Draws the props of one friend, in disc units (radius 1), over the face. */
export function drawGear(c: CanvasRenderingContext2D, gear: Gear, fear = 0, _time = 0): void {
  // How scared, 0 to 1: moustaches, masks and goggles get out of the way.
  const s = Math.max(0, Math.min(1, (fear - 0.15) * 4));
  const P = (d: string, fill: string | null, line: string | null = INK, w = 0.07): void => stroke(c, d, line, w, fill);
  const O = (x: number, y: number, r: number, fill: string | null, w = 0.07, line = INK): void => {
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (w) { c.lineWidth = w; c.strokeStyle = line; c.stroke(); }
  };
  const moved = (y: number, draw: () => void): void => { c.save(); c.translate(0, y * s); draw(); c.restore(); };
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  switch (gear) {
    case 'sport':
      P('M -0.93 -0.46 Q 0 -0.9 0.93 -0.46 L 0.86 -0.82 Q 0 -1.24 -0.86 -0.82 Z', '#ffffff');
      P('M -0.9 -0.64 Q 0 -1.07 0.9 -0.64', null, '#e3124a', 0.12);
      P('M -0.2 -1.0 L 0.04 -0.86 L -0.08 -0.82 L 0.16 -0.72', null, '#2457e0');
      P('M -0.5 0.72 Q 0 1.06 0.5 0.72', null, INK, 0.05);
      P('M -0.02 0.9 h 0.3 a 0.14 0.14 0 1 1 -0.14 0.2 h -0.16 Z', '#ffd23f');
      break;
    case 'cowboy':
      P('M -0.6 -0.82 Q -0.7 -1.56 -0.22 -1.42 Q 0 -1.3 0.22 -1.42 Q 0.7 -1.56 0.6 -0.82 Z', '#8a5a2a');
      P('M -1.24 -0.98 Q -1.0 -0.5 0 -0.86 Q 1.0 -0.5 1.24 -0.98 Q 0.7 -0.74 0 -1.04 Q -0.7 -0.74 -1.24 -0.98 Z', '#8a5a2a');
      moved(0.2, () => P('M -0.62 0.74 Q 0 0.98 0.62 0.74 L 0 1.3 Z', '#e3124a'));
      break;
    case 'chef':
      P('M -0.56 -0.78 L -0.62 -1.12 C -1.02 -1.2 -0.84 -1.72 -0.4 -1.5 C -0.3 -1.92 0.3 -1.92 0.4 -1.5 C 0.84 -1.72 1.02 -1.2 0.62 -1.12 L 0.56 -0.78 Q 0 -0.96 -0.56 -0.78 Z', '#ffffff');
      moved(-0.14, () => P('M 0 0.24 C -0.2 0.12 -0.4 0.38 -0.62 0.22 C -0.54 0.52 -0.16 0.44 0 0.34 C 0.16 0.44 0.54 0.52 0.62 0.22 C 0.4 0.38 0.2 0.12 0 0.24 Z', '#7a3a12'));
      break;
    case 'pirate':
      P('M -0.9 -0.62 Q 0 -1.3 0.9 -0.62 Q 0 -0.96 -0.9 -0.62 Z', '#e3124a');
      P('M 0.86 -0.66 l 0.42 -0.02 l -0.2 0.3 Z', '#e3124a');
      O(-0.34, -0.86, 0.06, '#fff', 0);
      O(0.2, -0.94, 0.06, '#fff', 0);
      P('M -0.88 -0.5 L 0.9 0.02', null);
      O(0.34, -0.14, 0.31, '#171020');
      O(-0.88, 0.14, 0.15, null, 0.07, '#ffc61a');
      break;
    case 'quiff':
      shades(c, s);
      moved(-0.14, () => P('M 0 0.22 C -0.2 0.1 -0.44 0.46 -0.78 0.14 C -0.7 0.62 -0.2 0.52 0 0.34 C 0.2 0.52 0.7 0.62 0.78 0.14 C 0.44 0.46 0.2 0.1 0 0.22 Z', INK, INK, 0.05));
      P('M -0.6 -0.78 C -0.8 -1.55 0.1 -1.7 0.75 -1.45 C 0.4 -1.3 0.72 -1.05 0.55 -0.82 Q 0 -1.0 -0.6 -0.78 Z', '#ffb000', INK, 0.09);
      P('M 0 0.94 L -0.4 0.76 L -0.4 1.14 Z M 0 0.94 L 0.4 0.76 L 0.4 1.14 Z', '#e3124a', INK, 0.06);
      break;
    case 'grandpa':
      P('M -0.86 -0.34 Q -1.14 -0.62 -0.8 -0.72 M 0.86 -0.34 Q 1.14 -0.62 0.8 -0.72', null, '#fff', 0.2);
      moved(-0.08, () => P('M -0.62 -0.5 Q -0.4 -0.72 -0.12 -0.5 M 0.62 -0.5 Q 0.4 -0.72 0.12 -0.5', null, '#fff', 0.17));
      moved(-0.14, () => P('M 0 0.2 C -0.3 0.02 -0.78 0.22 -0.64 0.66 C -0.5 0.52 -0.4 0.74 -0.2 0.56 C -0.1 0.72 0.1 0.72 0.2 0.56 C 0.4 0.74 0.5 0.52 0.64 0.66 C 0.78 0.22 0.3 0.02 0 0.2 Z', '#ffffff'));
      O(0.34, -0.14, 0.36, null, 0.07, '#ffc61a');
      P('M 0.66 -0.02 Q 0.86 0.4 0.72 0.8', null, '#ffc61a', 0.035);
      break;
    case 'rock':
      P('M -0.5 -0.84 L -0.62 -1.44 L -0.24 -1.1 L -0.12 -1.72 L 0.12 -1.14 L 0.44 -1.6 L 0.4 -1.02 L 0.74 -1.2 L 0.52 -0.82 Q 0 -1.04 -0.5 -0.84 Z', '#ff2e93');
      P('M 0.62 -0.02 L 0.44 0.28 L 0.64 0.26 L 0.5 0.56', null, '#ffd23f', 0.11);
      O(-0.9, 0.16, 0.13, null, 0.07, '#e8e8f0');
      break;
    case 'detective':
      P('M -0.66 -0.78 Q -0.6 -1.46 0 -1.46 Q 0.6 -1.46 0.66 -0.78 Z', '#b98a52');
      P('M -1.08 -0.66 Q 0 -1.14 1.08 -0.66 Q 0 -0.84 -1.08 -0.66 Z', '#b98a52');
      P('M -0.66 -0.86 Q 0 -1.04 0.66 -0.86', null, '#5a3a1a', 0.14);
      moved(0.35, () => {
        O(0.36, -0.12, 0.34, 'rgba(190,235,255,0.35)', 0.1);
        P('M 0.6 0.12 L 0.96 0.56', null, '#8a5a2a', 0.16);
      });
      break;
    case 'wizard':
      P('M -0.82 -0.72 Q -0.3 -1.2 0.14 -1.92 Q 0.3 -1.5 0.56 -1.5 Q 0.42 -1.1 0.82 -0.72 Q 0 -1.04 -0.82 -0.72 Z', '#3b2a9e');
      for (const [x, y] of [[-0.2, -1.06], [0.26, -1.3], [0.34, -0.94]]) O(x, y, 0.07, '#ffd23f', 0);
      moved(0.34, () => P('M -0.5 0.56 Q 0 0.66 0.5 0.56 Q 0.3 1.1 0.04 1.34 Q -0.3 1.1 -0.5 0.56 Z', '#f2f2ff'));
      break;
    case 'clown':
      for (const [x, y] of [[-0.9, -0.55], [-1.02, -0.18], [-0.62, -0.86], [0.9, -0.55], [1.02, -0.18], [0.62, -0.86]]) O(x, y, 0.26, '#ff7a1a');
      O(0, 0.1, 0.18, '#e3124a');
      P('M 0 0.96 L -0.46 0.76 L -0.46 1.14 Z M 0 0.96 L 0.46 0.76 L 0.46 1.14 Z', '#ffd23f');
      break;
    case 'ninja':
      P('M -0.97 -0.34 Q 0 -0.6 0.97 -0.34 Q 0.86 -0.98 0 -1.02 Q -0.86 -0.98 -0.97 -0.34 Z', '#1c1830');
      moved(0.62, () => P('M -0.95 0.16 Q 0 0.02 0.95 0.16 Q 0.86 0.98 0 1.02 Q -0.86 0.98 -0.95 0.16 Z', '#1c1830'));
      P('M 0.88 -0.6 l 0.46 -0.2 l -0.14 0.32 l 0.26 0.14 Z', '#1c1830');
      break;
    case 'band': // the fighter: headband, angry brows, a plaster and a fang
      P('M -0.93 -0.5 Q 0 -1.08 0.93 -0.5 L 0.82 -0.72 Q 0 -1.34 -0.82 -0.72 Z', '#2fbf71');
      P('M 0.9 -0.62 L 1.34 -0.82 L 1.18 -0.48 Z', '#2fbf71');
      if (s === 0) {
        P('M -0.62 -0.56 L -0.12 -0.36 M 0.62 -0.56 L 0.12 -0.36', null, INK, 0.12);
        P('M 0.07 0.44 L 0.19 0.43 L 0.14 0.6 Z', '#ffffff', INK, 0.03);
      }
      c.translate(-0.62, 0.3);
      c.rotate(-0.5);
      P('M -0.22 -0.09 L 0.22 -0.09 Q 0.3 0 0.22 0.09 L -0.22 0.09 Q -0.3 0 -0.22 -0.09 Z', '#ffd3a0', '#8a4a20', 0.04);
      P('M -0.07 -0.09 L -0.07 0.09 M 0.07 -0.09 L 0.07 0.09', null, '#8a4a20', 0.03);
      break;
    case 'nerd': // slick side parting, taped square glasses, buck teeth, a pencil
      P('M -0.9 -0.52 Q -0.86 -1.22 0 -1.2 Q 0.86 -1.22 0.92 -0.5 Q 0.5 -0.86 -0.28 -0.84 Q -0.66 -0.82 -0.9 -0.52 Z', '#3a2418');
      P('M -0.3 -1.17 Q -0.2 -1.0 -0.28 -0.85', null, '#8a5a3a', 0.06);
      moved(-0.1, () => {
        for (const x of [-0.72, 0.08]) P(`M ${x} -0.44 h 0.64 v 0.5 h -0.64 Z`, 'rgba(200,235,255,0.18)', INK, 0.12);
        P('M -0.08 -0.24 H 0.08 M -0.72 -0.28 L -0.94 -0.34 M 0.72 -0.28 L 0.94 -0.34', null, INK, 0.09);
        P('M -0.11 -0.33 L 0.11 -0.33 L 0.11 -0.15 L -0.11 -0.15 Z', '#ffffff', INK, 0.035);
      });
      if (s === 0) P('M -0.14 0.45 h 0.13 v 0.2 h -0.13 Z M 0.01 0.45 h 0.13 v 0.2 h -0.13 Z', '#ffffff', INK, 0.045);
      P('M 0.74 -0.34 L 1.2 -0.92', null, INK, 0.2);
      P('M 0.74 -0.34 L 1.2 -0.92', null, '#ffd23f', 0.11);
      O(1.22, -0.95, 0.08, '#ff7a9c', 0.04);
      break;
    case 'diver':
      moved(-0.55, () => P('M -0.8 -0.36 h 1.6 q 0.1 0.52 -0.4 0.5 q -0.24 0 -0.4 -0.18 q -0.16 0.18 -0.4 0.18 q -0.5 0.02 -0.4 -0.5 Z', 'rgba(170,230,255,0.4)', '#ff7a1a', 0.11));
      P('M 0.86 0.5 Q 1.2 0.4 1.1 -0.2 L 1.1 -1.1', null, INK, 0.26);
      P('M 0.86 0.5 Q 1.2 0.4 1.1 -0.2 L 1.1 -1.1', null, '#ffd23f', 0.13);
      O(1.22, -1.36, 0.1, '#dff6ff', 0.04, '#1577ad');
      break;
  }
  c.restore();
}
