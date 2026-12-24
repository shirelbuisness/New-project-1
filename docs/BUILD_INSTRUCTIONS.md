# Build instructions: a funny-faces carrom puzzle game for mobile players in India

Working title: **Carrom Faces**. You are building this game for Shirel, a second-year computer science student and a beginner.

## 0. How to work

**This is an unattended overnight run.** Shirel is asleep. Work to the end without waiting for approval.

**First, while she is still awake (about 5 minutes):** check Node and git, install all packages and the Playwright browser, then run one build, one test and one screenshot. Ask every question and permission you need now. Then write in Hebrew: "אפשר ללכת לישון".

**Then:**
- Build milestones 1-4 and 6-7 from section 15, in order. Skip the test with people.
- At the end of each milestone: run the tests, play it in the browser at 390x844, save screenshots in `screenshots/`, commit, and continue.
- Write a short `CLAUDE.md` with the key rules, and keep `PROGRESS.md` up to date, so a stopped run can resume from it.
- Do not publish or deploy anything, create accounts, accept terms, spend money, or touch files outside this folder.
- Anything that needs an outside service: leave a placeholder and note it.
- Follow the reference pictures for the look. For an open choice, pick the simplest good option and record it in `DECISIONS.md`. Do not change the rules or the look described here.
- If something is stuck after three honest attempts, note it and move on.
- Never report something as working unless you ran it and saw it.

**At the end** write `MORNING.md` in Hebrew: what works, what does not, what you did not test (real phone, sound), how to play on a phone on the same Wi-Fi (`npm run dev -- --host`), and what needs her decision.

Talk to her in Hebrew. Code, comments and in-game text are in English.

Reference pictures (in `reference/`):
- `carrom lively version with faces.png`: the main game screen. This is the look to build.
- `carrom disc faces and reactions.png`: the characters. The Hebrew labels explain each state and are not game text.
- `carrom E and H combined aim and win.png`: the success burst and "NICE!". The blue background in it is outdated.

## 1. The game in one paragraph

A single-player carrom puzzle. Each level is a board with discs that have faces. You slide the striker along its baseline, pull it back and release. Pocket the discs in a limited number of shots. The discs react: they get nervous as you pull, panic when you aim at them, scream as they fall, and laugh when you miss. Each disc can carry a common first name, so a player can send a friend "Rahul fell in! Your turn".

**Audience:** India, mostly ages 18-30 and also 30-45, women and men, mainly Android phones, many of them inexpensive, often on weak networks.

**Feeling:** funny, warm, instantly clear. Not cluttered.

## 2. Principles

1. One shot must be fun by itself.
2. A new player takes a first shot within 5 seconds of opening. No menu, no sign-up.
3. A level lasts 20-60 seconds. Retry is instant.
4. No lives, no waiting, no forced ads in the first 10 levels.
5. A hard level should end in "almost!", not in hopelessness.
6. The board stays readable. Effects appear on events, then disappear.
7. Design must not look like a generic AI-made app. Keep to section 3.

## 3. Look

- Portrait, designed at 390x844, scaling to other phones.
- Background: vertical gradient `#6a22c9` > `#c6237f` > `#ff7a2f`, with very faint white sun rays behind the board.
- Board: playing surface `#ffd999`, inner frame `#4b2a16`, outer frame `#6b3a1c`, drop shadow `#3d1259`.
- Pockets: `#1c120b` with a `#ffc21a` rim. Board lines `#c47a3a`, baseline dots `#e0352b`.
- Discs are thick 3D toys with a gloss highlight and a soft shadow.
  - White `#fffaf0`, side `#b9ab8a`
  - Black `#3a322e`, side `#0f0c0a`
  - Queen (red) `#ff3b30`, side `#9d100a`, wears a gold crown
  - Striker (turquoise) `#1fd1c0`, side `#0b766c`, clearly bigger
- Font: Baloo 2, bundled with the game.
- Top: level number inside a segmented progress ring, with a short line such as "2 more!".
- Bottom: three stars.
- Aim: rubber band behind the striker and a dotted path that shows up to the first wall bounce or first disc hit.

## 4. Characters and reactions

| State | When | Face | Sound |
|---|---|---|---|
| Calm | idle | small smile, blinks, looks around | occasional hum |
| Suspicious | pull has started | side-eye, one brow up | "hm?" |
| Scared | aim line points at this disc | huge eyes, round mouth, sweat drop | gasp |
| Panic | aimed at, pull above 70% | screaming mouth, shaking, more sweat | rising squeal |
| Falling | pocketed | spiral eyes, tongue out, spins | cartoon "waaah" |
| Laughing | a shot pockets nothing | closed laughing eyes, tears | short giggle |
| Hit | collision | squash and stretch, surprised | wooden clack |
| Near miss | stops at a pocket edge | wipes sweat, relieved grin | "phew" |

Fear grows continuously with pull strength. This is the heart of the game, so tune it carefully. Eyes follow the striker. Laughing lasts under 1 second and never blocks the next shot.

Draw faces in code (canvas), not as image files. Create sounds with the Web Audio API or use files with a license that allows commercial use, and record the source. Add a mute button.

## 5. Rules

- The striker moves sideways along the baseline. Dragging it away from the baseline aims and sets power. Releasing shoots. Make these two gestures hard to confuse. Dragging back to the start cancels.
- A level is won when all target discs are pocketed within the shot limit.
- If the striker falls into a pocket, the shot is lost and the striker returns.
- Queen: pocketing it last earns a star.
- Stars: 1 for winning, 1 for a shot to spare, 1 for the queen last (in levels without a queen, 2 shots to spare).
- Friction and bounce are identical every time. The same input must give the same result.

**Moments of joy:** when the last disc is heading to a pocket, slow motion for half a second. Two or more discs in one shot shows "DOUBLE!" or "TRIPLE!". After a win the next level is one tap away. Vary sounds and reactions so they do not repeat back to back.

All discs on a level are targets unless stated. At most 9 discs on screen. In levels with unlimited shots, stars are given by number of shots used.

**Duel rules:** each player owns white or black. Pocketing your own disc gives another turn. Pocketing the other colour counts for the opponent and ends the turn. The striker falling ends the turn and returns one of your pocketed discs. The queen counts for whoever pockets it, only after they have pocketed one of their own. Most points wins when the board is empty.

**Turn flow:** a shot ends when everything stops moving (cap it at 8 seconds). The level is lost when the shots run out; the retry button appears at once. Pocketing the queen early is allowed but gives no queen star.

## 6. Twenty levels, four worlds

Each new element appears alone first. Then roughly three easy levels and one hard one. The last level of each world is a boss.

| Level | World and board | What happens |
|---|---|---|
| 1 | Courtyard, square | 1 disc straight ahead. Cannot fail: unlimited shots. |
| 2 | Courtyard | 1 disc at an angle |
| 3 | Courtyard | 2 discs |
| 4 | Courtyard | First wall bounce |
| 5 | Courtyard | Boss: the big King disc, needs 2 pockets (returns once) |
| 6 | Roundabout, circular board | Curved walls |
| 7 | Roundabout | Queen appears |
| 8 | Roundabout | 4 discs, order matters |
| 9 | Roundabout | 5 pockets instead of 4 |
| 10 | Roundabout | Hard boss: queen guarded by black discs |
| 11 | Bazaar, hexagon board | 6 pockets |
| 12 | Bazaar | Wooden crate blocks the path |
| 13 | Bazaar | Sleeping disc (snoring): hit once to wake, then pocket |
| 14 | Bazaar | Crates and sleeper together |
| 15 | Bazaar | Boss: sleeping King surrounded by crates |
| 16 | Monsoon, hourglass board | Narrow middle |
| 17 | Monsoon | Puddles: discs slide farther |
| 18 | Monsoon | Baby disc that must NOT fall. Falling loses the level. |
| 19 | Monsoon | Shy disc that hops a little away when aimed at for 2 seconds, at most once per shot |
| 20 | Monsoon | Final boss combining the above |

Each world changes the board shape, background tint and one set of reactions. Keep the frame and disc style the same.

Levels live in JSON files: board shape, discs (type, position), obstacles, shot limit. New levels must be addable without touching code.

## 6b. Screens

- **First launch:** straight into level 1, with an animated finger showing drag and release. No text wall.
- **Game:** as in section 3, plus small mute and map buttons.
- **Win:** stars fly in, the discs celebrate, a big Next button, a smaller Send button.
- **Fail:** the discs laugh briefly, a big Retry button; after 3 fails also "Ask a friend".
- **Map:** the four worlds, stars per level, rangoli progress, daily challenge, duel.
- **Settings:** sound, vibration, privacy notice.

## 7. Level checker (required)

Give the checker a time budget of a few minutes per level so it cannot run all night. If a level fails, adjust its layout and check again. Write a script that runs the same physics without graphics and tries thousands of shots per level (positions, angles, powers, shot sequences). For each level report:

- whether it can be won, with an example solution,
- how many random and near-best attempts succeed,
- how sensitive the solution is to small aiming errors (this is what "luck" feels like),
- a difficulty score.

A shot sequence is too large to search blindly: sample many first shots, keep the best results, and continue from those (beam search). Starting targets, to be tuned after real play: easy levels are won when the known solution is off by 3 degrees; hard levels by 1 degree. No level ships unless it is solvable, tolerant enough to aiming error, and fits its planned difficulty. Save the report as a table in `LEVEL_REPORT.md`.

## 8. Names

- The player never types a name. The game assigns them, and the set changes daily.
- First names only: Amit, Neha, Vikas, Sneha, Nikhil, Kavya, Rahul, Isha, Sahil, Riya, Aman, Simran, Farhan, Ayesha, Deepak, Ankit.
- No surnames (they can signal caste), no names of gods or religious figures, no celebrities.
- Keep the list in one file. Note in `MORNING.md` that someone from India should review it before launch.
- A small name tag sits under each disc.
- "Today's target": one disc is marked and is extra jumpy. Pocketing it first adds one bonus point to the rangoli.

## 9. Sharing (no accounts, no server)

- After pocketing a named disc: button "Send to your Rahul". Uses the Web Share API, with a WhatsApp link as fallback. The player chooses the recipient.
- Preset friendly text only, for example: "Rahul fell in! 😂 Your turn" plus a link.
- **Revenge link:** opens the same level with the same names and shows the score to beat.
- **Help link:** shown after 3 failures. A friend opens the same level and can try it.
- Share picture: the falling face, generated on the device. A short video clip can come later.
- Links contain only level, names set and score. No personal data.

## 10. Duel (same phone)

Two players take turns on one board. Each pockets their own colour; the queen decides a tie. Discs cheer and boo. Online duels are a later version.

## 11. Reasons to come back

- **Win streak:** 3 first-try wins give a "super striker" (heavier) for one level. A level checker rule: every level must be winnable without it.
- **Rangoli:** earned stars fill a geometric pattern, one per world. Always show how much is missing.
- **Daily challenge:** one level, the same for everyone that day. There is no server, so generate and check a year of them at build time and pick by date. Result shared as a short emoji line without spoiling the solution.
- **Daily streak:** one missed day per week is forgiven.
- **New faces:** each world unlocks a reaction or a hat.

## 12. Money and measurement

Version 1 contains **no real ad or payment code**. Build one small `ads` module with placeholders so a provider can be added later:
- optional rewarded ad for one extra shot or a hint,
- an occasional ad between levels after level 10, never after a failure,
- remove-ads purchase.

Record anonymous events: session start, level start, win, fail, retries, quit level, share tapped, link opened. Keep them behind one `analytics` module. Store events on the device only for now, suggest a free service in `MORNING.md`, and add a short privacy notice.

## 13. Technical

- TypeScript and Vite. Canvas 2D. No heavy game engine.
- Write the circle physics yourself with a fixed time step, so it is deterministic and the level checker can reuse it.
- Installable web app (PWA) that works offline after the first load.
- 60 fps on an inexpensive Android phone. First download under 3 MB.
- Save progress on the device.
- Keep physics, rendering, levels, characters, sound, sharing, ads and analytics in separate modules.
- Tests for physics determinism, win and lose rules, stars, and link encoding.
- Later: package for Google Play. Do not do it now.

**Physics starting values** (tune by feel): board 360 x 480 units; disc radius 16, striker 22, pocket 24; striker mass 2x a disc; maximum pull 120 px; friction so that a full-power shot crosses the board about three times; wall bounce 0.8, disc bounce 0.92. A disc falls when its center enters the pocket. Use small sub-steps so fast discs never pass through each other or walls.

## 14. Known traps

- **Phone gestures:** stop pull-to-refresh and page scrolling (`touch-action: none`, `overscroll-behavior: none`). Keep aiming away from screen edges, where Android's back gesture lives.
- **Sound:** mobile browsers allow audio only after the first touch.
- **Links opened from WhatsApp** may open in an in-app browser. The game must work there. Saved progress may not carry over between browsers.
- **Sharing:** the Web Share API and sharing images are not supported everywhere. Always keep a plain WhatsApp link fallback.
- **Without a server** the sender never learns whether a friend played. Do not build any text or feature that pretends otherwise.
- **Hosting:** use Cloudflare Pages or another host whose free plan allows commercial use. Vercel's free Hobby plan does not.
- **Ads and Google Play:** AdMob does not work in a plain web app or a Trusted Web Activity. Package with Capacitor when ads are added. Check current ad policies then.
- **Google Play release:** a new personal developer account needs a closed test with at least 12 testers for 14 days in a row before going public. Verify the current rule and plan for it.
- **Children:** the game looks playful. Keep analytics local in this version, and list in `MORNING.md` that rules for users under 18 must be checked before adding ads or remote analytics.

## 15. Milestones

1. **The feel:** one level, striker, physics, pockets. Plain discs. Tune until a single shot feels good before moving on, and describe the tuning in `DECISIONS.md`.
2. **The life:** faces, all reactions, sounds, success burst. Fear must visibly grow with the pull.
3. **Levels 1-10** and the level checker.
4. **Names and sharing** with revenge and help links.
5. **Test with 20 people** (not tonight). Write the short Hebrew guide: what to watch for and what to ask.
6. **Levels 11-20**, new boards, fixes from the test.
7. **Duel, daily challenge, streaks, rangoli.**

## 16. Done means

- A stranger understands what to do without explanation.
- All 20 levels pass the checker.
- Works in a phone-sized browser, offline, with sound and mute. A real phone is checked by Shirel in the morning.
- A shared link opens the right level in a fresh browser session.
- You have played through it yourself. `MORNING.md` says honestly what still feels weak, and explains simply what you built so she can learn from it.
