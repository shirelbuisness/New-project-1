// Level checker: plays thousands of shots with the real rules and no graphics.
//   node scripts/check-levels.ts            (all levels)
//   node scripts/check-levels.ts 3 5        (only these)
//   node scripts/check-levels.ts --report   (write LEVEL_REPORT.md from the results)
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { LevelData } from '../src/levels/types.ts';
import { check } from './checker.ts';

const DATA = new URL('../src/levels/data/', import.meta.url);
const OUT = new URL('../.check/', import.meta.url);

const args = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
if (args[0] === '--report') {
  const rows = readdirSync(OUT).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(new URL(f, OUT), 'utf8'))).sort((a, b) => a.id - b.id);
  const table = rows.map((r) => `| ${r.id} | ${r.title} | ${r.planned} | ${r.winnable ? 'yes' : 'NO'} | ${r.used}/${r.shots || '∞'} | ${(r.firstRate * 100).toFixed(1)}% | ±${r.tol}° (need ±${r.need}°) | ${r.difficulty} | ${r.pass ? 'PASS' : 'FAIL'} |`);
  const sol = rows.map((r) => `- Level ${r.id}: ${r.solution.map((s: { x: number; angle: number; power: number }) => `x=${s.x} angle=${s.angle}° power=${s.power}`).join(' → ') || 'none'}`);
  writeFileSync(new URL('../LEVEL_REPORT.md', import.meta.url), [
    '# Level report', '', 'Made by `node scripts/check-levels.ts`. Random success = share of random first shots that pocket something.',
    'Aim room = how far each scoring shot of the found solution can be off and still pocket as many discs.', '',
    '| Level | Title | Planned | Winnable | Shots | Random success | Aim room | Difficulty | Result |', '|---|---|---|---|---|---|---|---|---|', ...table,
    '', '## Example solutions', '', ...sol, ''].join('\n'));
} else {
  for (const f of readdirSync(DATA).sort()) {
    const level: LevelData = JSON.parse(readFileSync(new URL(f, DATA), 'utf8'));
    if (args.length && !args.includes(String(level.id))) continue;
    const t = Date.now();
    const r = check(level);
    writeFileSync(new URL(`level-${String(level.id).padStart(2, '0')}.json`, OUT), JSON.stringify(r));
    console.log(`level ${r.id} ${r.pass ? 'PASS' : 'FAIL'} win=${r.winnable} used=${r.used} tol=${r.tol}/${r.need} first=${(r.firstRate * 100).toFixed(1)}% diff=${r.difficulty} ${((Date.now() - t) / 1000).toFixed(1)}s`);
  }
}
