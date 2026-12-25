# Level report

Made by `node scripts/check-levels.ts`. Random success = share of random first shots that pocket something.
Aim room = how far each scoring shot of the found solution can be off and still pocket as many discs.

| Level | Title | Planned | Winnable | Shots | Random success | Aim room | Difficulty | Result |
|---|---|---|---|---|---|---|---|---|
| 1 | Hello, disc | easy | yes | 1/∞ | 10.0% | ±5° (need ±3°) | 15 | PASS |
| 2 | A little angle | easy | yes | 1/2 | 9.9% | ±3° (need ±3°) | 25 | PASS |
| 3 | Two friends | easy | yes | 2/4 | 17.6% | ±3° (need ±3°) | 25 | PASS |
| 4 | Off the wall | medium | yes | 3/5 | 6.3% | ±2.5° (need ±2.5°) | 62 | PASS |
| 5 | The King | medium | yes | 2/3 | 7.1% | ±2.5° (need ±2.5°) | 49 | PASS |
| 6 | Roundabout | easy | yes | 2/3 | 22.6% | ±3° (need ±3°) | 25 | PASS |
| 7 | Her Majesty | medium | yes | 3/4 | 16.3% | ±2.5° (need ±2.5°) | 38 | PASS |
| 8 | Think first | hard | yes | 3/5 | 7.2% | ±2° (need ±2°) | 61 | PASS |

## Example solutions

- Level 1: x=207.6 angle=73.4° power=98.1
- Level 2: x=143.5 angle=101.41° power=72.3
- Level 3: x=121.8 angle=95.75° power=69.2 → x=206.3 angle=77.1° power=117.4
- Level 4: x=196.6 angle=127.87° power=116 → x=153.4 angle=128.44° power=91.9 → x=229.8 angle=141.21° power=87.4
- Level 5: x=91.6 angle=57.73° power=103.7 → x=258.9 angle=86.16° power=67.6
- Level 6: x=182.8 angle=78.27° power=119 → x=214 angle=156.26° power=67
- Level 7: x=232.9 angle=72.61° power=109.6 → x=239 angle=146.57° power=76.3 → x=120.1 angle=34.58° power=95
- Level 8: x=190 angle=93.37° power=102.9 → x=230.2 angle=146.97° power=110.4 → x=125.5 angle=120.66° power=84.3
