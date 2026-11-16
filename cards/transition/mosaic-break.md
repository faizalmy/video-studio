---
name: mosaic-break
one-liner: a still of the outgoing shot breaks into tiles on a dotted grid, washing as it goes, uncovering the next shot below
use-when: a promo cut between two takes where the change of view should feel like a reset
formats: [promo]
engine: remotion
beat-synced: yes
duration: 22-24 frames at 30 fps
energy: high
verdict: approved
verdict-note: a clear reset between two takes, used once
learned: 2026-10
code: [kits/fx.tsx, templates/promo-dense-ui/src/Promo.tsx]
rules: [B6, M7, B1, R6, L5]
related: [send-wash, screen-wall-collapse, whip-macro-crop, shotcraft:mosaic-reframe, shotcraft:fracture, shotcraft:wipe-transitions]
---
## Intent

The outgoing frame freezes and is visibly taken apart: a grid with round nodes appears over it, the picture washes,
and the tiles drop away one by one to reveal the next take already playing underneath. It reads as "and now
something different" without a flash.

## Core motion

- A still of the outgoing shot's last moment, split into `cols x rows = 8 x 5` tiles.
- Wash on the still: `k` ramps 0 to 0.75 over 8 frames (`out`), using the same wash filter and tint as the send wash.
- Grid: lines at 0.22 white, 1 px, round caps; a 3.5 px node at every crossing at 0.8 white; fades in at frame 2 over
  4 frames, out at `span - 4` over 6.
- **lifeline**: each tile starts leaving at `4 + hash(i) * (span - 12)` frames and scales to 0 over 8 frames with the
  `exit` ease (`0.7, 0, 0.84, 0`), opacity `1 - 0.6t`; the hash spread is what makes it break, not wipe.
- The next take plays under it from the cut.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| grid | 8 x 5 | finer turns to noise, coarser reads as a slideshow wipe |
| `span` | 22 frames (overlay 24) | shorter is a glitch; longer stalls the cut |
| tile exit | 8 frames, `exit` ease | |
| wash | up to 0.75 over 8 frames | full wash hides that it is the same frame |
| grid line | 0.22 white, round caps | brighter grids read as graph paper |
| nodes | r 3.5 at 0.8 white | |

## Sound

A sub drop 2 frames after the cut at 0.4, pinned by peak (S5).

## Traps

- It counts as one of the 3 full-frame impacts allowed in a promo (B6), with the wall collapse.
- Reusing it for a second cut turned a signature into a pattern (M7).

## Never

- No random tile order: delays are a hash of the tile index (R6).
- No glowing grid; the grid is gone within the span.
