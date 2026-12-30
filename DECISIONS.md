# Decisions

## Feel (tuned by numbers, not yet by hand on a phone)
- Friction 230 units/s² plus 0.32 x speed; top speed 1350. A full shot crosses the board about 2.8 times (spec asked about 3).
- Radii grown after screenshots showed tiny faces: disc 16→20, striker 22→26, king 27, pocket 24→28.
- Slide sideways moves the striker; dragging down aims. Once aiming starts the striker is locked. Pulls under 16 units cancel.
- Slow motion 0.5 s before the winning disc falls (the shot is simulated first on a copy).

## Look (changed from spec section 3, at Shirel's request)
- "Indian truck art toy box": deep peacock/indigo skies, marigold garland, rani-pink painted frame, ink outlines, one accessory per character.

## Rules and scope
- Striker falling in the same shot as the last disc still wins.
- Level 1 "straight ahead" means striker, disc and pocket are on one line (there is no pocket straight up).
- Pilot: 8 levels, 4 fixed characters (Rahul, Neha, Vikas, Sneha) instead of daily changing names; the queen has no name.
- Daily, duel, rangoli, streaks: code kept, hidden in `src/features.ts`. Not tested. Today's target removed.
- Duel rules are still the old ones (the queen alone decides). Fix before turning duel on.

## Checker
- Aim room needed: easy 3°, medium 2.5°, hard 2°. Difficulty bands: easy 0-40, medium 25-65, hard 45-90.

## Technical
- Own small service worker instead of vite-plugin-pwa (its dependencies had audit warnings).
- Android app id `com.carromrani.game`. It can never change after the first Play upload.
- Level shape: at Shirel's request the round board (levels 6-8) is now an octagon. The circle shapes stay in the code, unused.
- Disc colours (Shirel's choice of direction): the queen is the only white disc, pearl with a gold ring and crown; the others are raspberry and blue; the striker is green.
- Faces (Shirel picked from mock-ups): raspberry discs are deadpan with a flat mouth, blue discs and the striker deadpan with a smirk, the queen is drawn like a French comic. Aimed at, they go from bored to shocked.
- The queen looks spoiled and haughty (heavy lids, fan, pout). Vikas the show-off wears sunglasses that jump to the forehead when aimed at. Waiting discs cycle through expressions.
- Sneha's nightcap replaced by headphones; new jewelled crown.
- Each friend has own props: Rahul glasses and tie, Neha plaster and fang, Vikas moustache and bow tie, Sneha flower and snore bubble. Sneha wears a flower (headphones and nightcap rejected). Queen: crown and fan only (open, folded or put away); no robe or pearls (rejected).
- Funny reactions: NYAH tongue on a near miss, HA HA on a miss, stars on a bonk; the queen laughs behind her fan.
- Each friend has an own colour (Shirel: no two alike): Rahul raspberry, Neha orange, Vikas blue, Sneha purple. Queen pearl, striker green.
- Cast of 12 chosen by Shirel, introduced level by level (`src/meta/names.ts`): athlete, cowboy, chef, pirate, show-off, grandpa, rock star, detective, wizard, clown, ninja, diver. Earlier nerd, fighter and flower girl removed. Vikas kept on the guess that she meant him by the moustached one. Names are placeholders to be reviewed.
- App renamed to Carrom Rani (the queen is the star; carrom players call her 'rani'). App id com.carromrani.game. A quick web search showed no Play listing by that name; that is not a trademark check.
- Shirel kept the fighter (Neha) and asked for a different nerd: Rahul now has square taped glasses, side parting, buck teeth, pencil. Level 4 got a second disc and a 4th shot; re-tuned and passes the checker.
- Risk (Shirel: winning was not exciting): foul (striker falls: one disc returns, one shot lost), 3 hearts (levels 3+, not on replays; 0 = replay the world; leaving half way costs one too), shots = solution + 1 (levels 3, 4, 7, 8: + 2 after a noisy-finger simulation showed 30-70% wins). Level 1 keeps unlimited shots and shows the hearts. Stars: win, a shot to spare, queen last or no fouls. May lose casual players: watch this in testing.
- Shirel asked for about 10% easier: pockets 28→30, one more shot on levels 4, 5, 7, 8. Simulated single-try average went from about 82% to 89%.
- Stuck players (Shirel: they would stop playing): gold arrow after 2 failed tries, one extra shot after 3, skip button after 5 (not on the last level). Out of hearts still sends back to level 3; fail counts stay, so help is waiting on the way back.
- India audience: English for the pilot. Sanjeev→Suresh (famous chef), Rahul→Nikhil (political mocking), Om→Tarun (sacred syllable). Game name stays; trademark register not checked.
- Levels 9-20 (spec section 6): laid out by random search until the checker passed; 5 pockets on the octagon (round board was disliked). Level 15 got 8 shots (simulated 67%), level 20 has no crate. The gold arrow now also counts waking a sleeper as progress.
- 60 levels and a daily challenge (Shirel: more levels, more interesting but passable): eight new worlds built by random layouts that had to pass the checker; 365 daily boards made at build time. Bumpers added as the new toy. Level 60 was made simpler so it would come out. Trick shots (bank, boing, chain) give a hint every 5, and the winning shot zooms in; neither changes the physics. Not claiming the game "improves skill" (unproven); the map shows the player's own pocketing percent instead.

- QA pass (2026-12-27): super striker waits on the nine levels where it simulated as harder; damaged saves are repaired instead of crashing; see docs/QA_REPORT.md.
- Retention (2026-12-28, Shirel asked what keeps players): daily boards made harder (95% -> 86% simulated); rangoli turned on as the thing being built from stars, shown on the winning screen with the next free hint; finishing a rangoli gives a hint. Left out on purpose: energy timers, fake near-misses, paid rescues.
- Sound (2026-12-28, Shirel disliked the normal sound): voices are soft round tones instead of a buzzy wave, the aim squeal is a quiet whistle, the idle humming is gone, the disc clack is a wooden knock. Pocketed friends glare from beside the level number (Shirel's idea).
- Polish pass (2026-12-30, asked from another of Shirel's chats): winning then opening the map no longer loses the win; the golden arrow is searched over several frames instead of freezing the phone; the queen's shocked mouth no longer reads as a moustache; seven easy later levels got one shot less (11, 13, 21, 28 with no super striker; 35, 48, 51, 58). Sound left untouched until Shirel answers.
- App icon: Shirel rejected the current one. Options were drawn; nothing changes until she picks. The splash screen is still the Capacitor default for the same reason.
- Icon (2026-12-30): Shirel picked option 1, the haughty queen on maroon. Splash uses the same.
- Ads (2026-12-30, Shirel: "we will do ads, maybe already now"): rewarded videos only, never shown on their own. A hint when none are left; after the last heart, keep your progress with one heart. Test ids only. minSdk raised 24 -> 26 for the AdMob plugin. Ads asked to be non-personalised and rated General. Under-18 rules still to be checked before real ids go in.
- Android build (2026-12-30): Shirel approved the Android SDK terms in chat. All Capacitor packages aligned on version 8 (the Android project and Node 22 match it; 9 needs Node 24), so minSdk is back to 24. Debug APK only; a store build needs her signing key.
- Launch pack (2026-12-30, Shirel asked for something that starts earning): docs/launch/. Recommendation: rewarded videos only, no purchases yet (nothing to remove, no forced ads). Ads are now off unless the build sets VITE_ADS=test or VITE_ADMOB_REWARDED, so test ads cannot reach a store build.
