## Action log
After each git push, deploy, deletion or external request, append one plain-words line to ACTIONS.md (date, action, target, result).

## Carrom Faces: key rules
- Specs: `docs/BUILD_INSTRUCTIONS.md`; later decisions in `docs/superpowers/specs/` win over it.
- Talk to Shirel in Hebrew. Code, comments and in-game text are English.
- Physics is deterministic: fixed step, only + - * / and sqrt inside `src/physics`.
- A level ships only if `node scripts/check-levels.ts` says PASS. Then run `--report`.
- Do not publish, create accounts, accept terms or spend money.
- Never say something works unless it was run and seen.
- Commands: `npm test`, `npm run build`, `npm run dev -- --host`, `npx cap sync android`.
