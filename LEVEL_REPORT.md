# Level report

Made by `node scripts/check-levels.ts`. Random success = share of random first shots that pocket something.
Aim room = how far each scoring shot of the found solution can be off and still pocket as many discs.

| Level | Title | Planned | Winnable | Shots | Random success | Aim room | Difficulty | Result |
|---|---|---|---|---|---|---|---|---|
| 1 | Hello, disc | easy | yes | 1/∞ | 10.0% | ±5° (need ±3°) | 15 | PASS |
| 2 | A little angle | easy | yes | 1/3 | 9.9% | ±3° (need ±3°) | 25 | PASS |
| 3 | Two friends | easy | yes | 2/4 | 21.6% | ±3° (need ±3°) | 25 | PASS |
| 4 | Off the wall | medium | yes | 2/3 | 3.3% | ±6° (need ±2.5°) | 47 | PASS |
| 5 | The King | medium | yes | 2/5 | 7.1% | ±2.5° (need ±2.5°) | 49 | PASS |
| 6 | Roundabout | easy | yes | 1/3 | 41.6% | ±6° (need ±3°) | 0 | PASS |
| 7 | Her Majesty | medium | yes | 2/4 | 30.4% | ±3° (need ±2.5°) | 25 | PASS |
| 8 | Think first | hard | yes | 3/5 | 8.4% | ±3° (need ±2°) | 51 | PASS |

## Example solutions

- Level 1: x=207.6 angle=73.4° power=98.1
- Level 2: x=143.5 angle=101.41° power=72.3
- Level 3: x=121.8 angle=95.75° power=69.2 → x=206.3 angle=77.1° power=117.4
- Level 4: x=192 angle=54.75° power=91.4 → x=111.7 angle=106.76° power=73
- Level 5: x=91.6 angle=57.73° power=103.7 → x=258.9 angle=86.16° power=67.6
- Level 6: x=139.2 angle=25.42° power=97.5
- Level 7: x=165.7 angle=53.9° power=117.8 → x=172.8 angle=135.27° power=66.1
- Level 8: x=193.1 angle=31.92° power=108.9 → x=215.7 angle=41.15° power=111.9 → x=170.7 angle=152.62° power=102.5
