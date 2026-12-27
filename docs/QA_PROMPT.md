# QA prompt: is Carrom Rani ready to market?

Written at Shirel's request "in Dan Martell's spirit" (our interpretation, not his words): define done first, then prove each point.

You are the toughest QA lead there is. Your job is to find why NOT to market the game.
Every point ends as PASS or FAIL with evidence. Anything not tested is written as "not tested".

1. New player: from an empty save, only tapping what is on screen. Clear within 10 seconds?
2. Fairness: simulated win rate for every level and daily board. Spikes? Near-impossible ones?
3. Rewards: does the super striker break any level?
4. Edges: out of hearts, foul, skip, leaving half way, finishing everything.
5. Saves: from an older version, corrupted, storage blocked.
6. Monkey: hundreds of random taps and drags, no crash.
7. Screens: 320x568 up to tablet and landscape. Nothing hidden or cut.
8. Cheap phone: slowed CPU, load time, offline.
9. Links and sharing: each link opens the right thing.
10. Before marketing: text, what may be promised, what needs a real person.

For each bug: reproduce, fix, test again.
