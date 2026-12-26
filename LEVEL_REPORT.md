# Level report

Made by `node scripts/check-levels.ts`. Random success = share of random first shots that pocket something.
Aim room = how far each scoring shot of the found solution can be off and still pocket as many discs.

| Level | Title | Planned | Winnable | Shots | Random success | Aim room | Difficulty | Result |
|---|---|---|---|---|---|---|---|---|
| 1 | Hello, disc | easy | yes | 1/∞ | 10.3% | ±5° (need ±3°) | 14 | PASS |
| 2 | A little angle | easy | yes | 1/2 | 10.3% | ±3° (need ±3°) | 24 | PASS |
| 3 | Two friends | easy | yes | 2/4 | 17.9% | ±3° (need ±3°) | 25 | PASS |
| 4 | Off the wall | medium | yes | 3/6 | 6.7% | ±2.5° (need ±2.5°) | 61 | PASS |
| 5 | The King | medium | yes | 2/4 | 7.6% | ±3° (need ±2.5°) | 45 | PASS |
| 6 | Roundabout | easy | yes | 2/3 | 23.5% | ±3° (need ±3°) | 25 | PASS |
| 7 | Her Majesty | medium | yes | 3/5 | 17.1% | ±2.5° (need ±2.5°) | 38 | PASS |
| 8 | Think first | hard | yes | 3/6 | 7.3% | ±2° (need ±2°) | 61 | PASS |
| 9 | Five pockets | medium | yes | 3/5 | 22.2% | ±4° (need ±2.5°) | 30 | PASS |
| 10 | Royal guard | hard | yes | 3/5 | 8.2% | ±2° (need ±2°) | 57 | PASS |
| 11 | Bazaar day | easy | yes | 2/4 | 31.4% | ±4° (need ±3°) | 20 | PASS |
| 12 | Mind the crate | medium | yes | 2/4 | 10.2% | ±3° (need ±2.5°) | 34 | PASS |
| 13 | Nap time | easy | yes | 3/5 | 12.4% | ±4° (need ±3°) | 30 | PASS |
| 14 | Do not disturb | medium | yes | 3/5 | 7.3% | ±3° (need ±2.5°) | 56 | PASS |
| 15 | Sleeping King | hard | yes | 5/8 | 10.8% | ±2° (need ±2°) | 67 | PASS |
| 16 | Tight squeeze | easy | yes | 1/3 | 12.5% | ±3° (need ±3°) | 15 | PASS |
| 17 | Puddles | medium | yes | 2/4 | 11.4% | ±2.5° (need ±2.5°) | 32 | PASS |
| 18 | The little one | medium | yes | 2/4 | 14.7% | ±3° (need ±2.5°) | 25 | PASS |
| 19 | So shy | medium | yes | 3/5 | 16.4% | ±2.5° (need ±2.5°) | 38 | PASS |
| 20 | Monsoon final | hard | yes | 4/6 | 20.1% | ±2.5° (need ±2°) | 48 | PASS |

## Example solutions

- Level 1: x=207.6 angle=73.4° power=98.1
- Level 2: x=143.5 angle=101.41° power=72.3
- Level 3: x=264.9062903285958 angle=undefined° power=undefined → x=257.7115548639558 angle=undefined° power=undefined
- Level 4: x=196.6 angle=127.87° power=116 → x=153.4 angle=128.44° power=91.9 → x=229.8 angle=141.21° power=87.4
- Level 5: x=91.6 angle=57.73° power=103.7 → x=258.9 angle=86.16° power=67.6
- Level 6: x=182.8 angle=78.27° power=119 → x=214 angle=156.26° power=67
- Level 7: x=232.9 angle=72.61° power=109.6 → x=156.3 angle=132.16° power=40.2 → x=215.8 angle=36.6° power=88.2
- Level 8: x=190 angle=93.37° power=102.9 → x=230.2 angle=146.97° power=110.4 → x=125.5 angle=120.66° power=84.3
- Level 9: x=141.6 angle=93.64° power=119.3 → x=205.3 angle=40.85° power=73.5 → x=194.1 angle=116.57° power=112.4
- Level 10: x=182.2 angle=143.1° power=118.2 → x=132.5 angle=72.8° power=118 → x=167.9 angle=139.8° power=79.4
- Level 11: x=119.3 angle=81.31° power=91.6 → x=123.2 angle=128.29° power=58.7
- Level 12: x=223.4 angle=49.64° power=86.7 → x=125 angle=141.9° power=79.4
- Level 13: x=191.3 angle=125.44° power=78.4 → x=188.9 angle=101.54° power=77.5 → x=200 angle=34.06° power=119.7
- Level 14: x=150.9 angle=131.04° power=56.3 → x=163.7 angle=36.49° power=83.9 → x=211 angle=190.27° power=74.6
- Level 15: x=182 angle=48.66° power=96.4 → x=138.2 angle=190.31° power=119.1 → x=115.4 angle=129.6° power=105.6 → x=233.2 angle=78.5° power=60.8 → x=197.6 angle=42.34° power=80.4
- Level 16: x=179.4 angle=91.63° power=105.8
- Level 17: x=248.3 angle=105.15° power=116.7 → x=235.5 angle=115.63° power=61.5
- Level 18: x=147.7 angle=102.72° power=107.5 → x=147.4 angle=168.83° power=100.6
- Level 19: x=154.3 angle=65.94° power=107.6 → x=250.1 angle=30.36° power=111.7 → x=249.5 angle=122.95° power=111
- Level 20: x=247.3 angle=84.11° power=102.4 → x=180.4 angle=42.17° power=100.7 → x=217.8 angle=90.99° power=100.7 → x=221.3 angle=348.68° power=106
