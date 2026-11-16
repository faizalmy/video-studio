---
name: depth-cards-push
one-liner: the reel's own screens float as tilted cards in depth while the camera pushes through them, a command card in front
use-when: the close of a reel, to recap what was shown and hand over the one action (an install command)
formats: [reel]
engine: remotion
beat-synced: yes
duration: 7 beats (about 3.4 s at 123 BPM) plus a 7-frame swing each side
energy: medium
verdict: approved
verdict-note: closed the reel on its own screens without repeating a feature beat
learned: 2026-11
code: templates/live-grid-reel/src/Reel.tsx
rules: [C2, M2, H5, H7, W1, L5]
related: [card-swing-beat, sharpen-words, shotcraft:page-waterfall-wall, shotcraft:depth-layer-moves, shotcraft:basic-3d-scene]
---
## Intent

Six stills of the same take, each at a moment the reel already showed, hang in 3D space around one card holding the
install command. The camera drifts forward through them and turns slightly, so the frame recaps the whole reel in one
look while the only thing to read is the command in front.

## Core motion

- Six tiles, 560 x 380 px, radius 18, each a crop of the take at a given second, at its own position, depth, rotateY
  and rotateZ around the card centre line.
- The whole group sits in one `preserve-3d` layer with `perspective: 1600`. **lifeline**: the push, translateZ from
  -260 to 140 px across the full shot, eased `bezier(0.45, 0, 0.55, 1)`.
- At the same time the group turns rotateY from -6 to 6 deg (same ease) and scales from 0.92 to 1 as it enters.
- Enters with the same 14-frame swing envelope as the feature cards (opacity over the first 35%), leaves over the
  last 14 frames on an ease-in cubic.
- The command card sits at translateZ 120 (always in front) and rises 30 px over 12 frames after the beat.
- The install line sharpens in from the beat (word blur 10 to 0, 2 frames apart).

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| push | translateZ -260 to 140 px | a longer push sends near tiles through the lens; shorter reads as a still |
| turn | rotateY -6 to 6 deg | more turns it into an orbit, which competes with the command |
| tile depths | z -160 to -380 px | all at one depth flattens it into a grid |
| tile tilts | rotateY 12-20 deg (alternating sign), rotateZ 3-5 deg | uniform tilts look stamped |
| tile positions | x +-240 to 310, y -500 to 560 px from centre | tiles over the command card hide it |
| command card | translateZ 120, mono 40 px, padding 38 x 46 | |
| length | `INSTALL_BEATS = 7` | under 3 beats the command cannot be read (M2) |

## Sound

No new hit on the push; the swish of the incoming swing covers the entry. Keep the logo hit for the slate after it.

## Traps

- Tiles from moments the reel never showed read as new content the viewer has to parse; reuse its own screens.
- Crops re-measured by eye landed on half a control; measure each crop off a still of the real take (H7).
- The command card behind any tile in depth: keep it at the front plane.

## Never

- Never title or caption a tile after the demo data inside it (H5).
- No glow or bloom on the command card; a tight self-coloured edge only (L5).
