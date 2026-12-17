---
name: clear-the-crowd
one-liner: the crowd loses its colour and sinks away in a growing circle around the few that matter
use-when: a line turns from all of them to one of them, without leaving the place
formats: [short, showcase, guide]
engine: remotion
beat-synced: optional
duration: 90 frames, at 60 fps
energy: low
verdict: approved
verdict-note: built once, in a silent 30 s test film; approved by the user on 17 Dec 2026, not yet in a published video
learned: 2026-12
code: kits/stage-3d-looks.tsx
rules: [H4, L5]
related: [field-pull-back, lifted-copy]
---
## Intent

The few keep their place and colour, everything else steps back. Nothing new has to be introduced. Seen once, at Branch
Education (1.6 s).

## Core motion

- `clearing(distance, radius)` per part gives 0 to 1. The radius grows from 0 on `travel`, 90 frames.
- Parts inside the circle sink first and shrink only at the very end (`1 - t^4`). The floor under them stays empty and dark.
- **lifeline**: the colour drains from the whole crowd over the same 90 frames, down to about 7% of itself. The circle alone
  is not enough, the eye still goes to the colourful edge.
- The chosen ones get a little brighter, about a third, at the same time.
- The camera comes closer on the same beat.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| circle | about 7 times the chosen group | smaller feels crowded, larger loses the "one of many" |
| colour left in the crowd | 7% | 0 looks like another place, 20% competes |
| soft edge | 4 units, one part wide | wider leaves half-sunk crumbs all around |

## Sound

None. It is the quiet move between two loud ones.

## Traps

- Parts that shrink while they sink look like scattered crumbs. Sink, then shrink.
- The drained colour needs the same lightness as before, or the crowd looks switched off.

## Never

- Never clear a crowd that stands for a share you are about to count (H4).
