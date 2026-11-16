---
name: chips-to-streaks
one-liner: two chips join on a link mark, smear off to the right, and come back as colour streaks that land on the next shot's bars
use-when: a promo beat about adding or connecting things, cutting into a board, timeline or chart with coloured bars
formats: [promo]
engine: remotion
beat-synced: yes
duration: chips 51 frames, streak overlay 44 frames (settle 30) at 30 fps
energy: high
verdict: approved
verdict-note: the streaks landing on real bars made the cut a cause and effect
learned: 2026-10
code: [kits/fx.tsx, templates/promo-dense-ui/src/shots/Type.tsx, templates/promo-dense-ui/src/Promo.tsx]
rules: [B1, H7, M1, S5, L5, R6]
related: [send-wash, line-into-file, whip-macro-crop, shotcraft:tear-streak-transitions, shotcraft:line-carry-transition]
---
## Intent

Two labels slide together and a link mark appears between them: "these join". Then the pair is thrown right as a
smear, and from the left the same energy returns as coloured streaks that decelerate and land exactly on the coloured
bars of the next shot. The motion carries across the cut and the landing proves where the joined things went.

## Core motion

- Chips: the left chip slides 140 to 640 px and the right one 1500 to 910 px over frames 2-20 (`snappy`); the round
  link mark fades in at 16 over 4 frames.
- Smear out: from frame 33 over 12 frames (`exit`, `0.7, 0, 0.84, 0`), the group moves 700 px right with a
  horizontal-only blur up to 80 px and fades out.
- Streaks: an overlay starting 33 frames into the chips shot, 44 frames long. Each bar starts at a hashed delay of
  0-8 frames and flies in from `-W * (0.36 to 0.83)` to its slot.
- **lifeline**: the bars' slots `[x, y, width, colour]` are read off the incoming shot's first frame and scaled by
  the window scale `win = 0.86`, so every streak lands on a real bar.
- While landing a streak is 2.4x its final width, blurred `4 + 60(1-t)` px on x and `4 + 6(1-t)` on y; it settles over
  `settle = 30` frames (`snappy`), opacity 0.85, then fades over frames 28-44 as the real bars take over.
- Incoming board: fades in over 14 frames inside a 0.86 window that grows to full bleed over frames 34-56.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| chip join | 18 frames `snappy` | |
| smear | frame 33, 12 frames, 700 px, 80 px blur | |
| streak travel | from 36-83% of frame width left of the slot | equal distances land together and read as one block |
| `settle` | 30 frames | shorter streaks smash in, longer ones overlap the board's own motion |
| width stretch | 2.4x to 1x | |
| `fade` | frames 28-44 | late fades double the bars |
| bar height | 30 px, radius 10 | |
| `win` | 0.86 | must equal the incoming shot's window scale |

## Sound

A snap as the chips join (frame 19), a swish on the smear (frame 38), pinned by peak (S5).

## Traps

- Streaks aimed at guessed positions landed beside the bars; read the rects off a still of the real take (H7).
- A window scale on the overlay that differs from the shot's own put every streak off by a few percent.

## Never

- No random calls: delays and distances are hashes of the bar index (R6).
- Streak colours are the bars' own colours, never a saturated accent added for show (L5).
