import '@fontsource/baloo-2/latin-800.css';
const ctx = (document.getElementById('game') as HTMLCanvasElement).getContext('2d')!;
await document.fonts.load('800 32px "Baloo 2"');
ctx.fillStyle = '#6a22c9';
ctx.fillRect(0, 0, 390, 844);
ctx.fillStyle = '#ffffff';
ctx.font = '800 32px "Baloo 2"';
ctx.fillText('Setup works', 100, 400);
