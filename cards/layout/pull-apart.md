---
name: pull-apart
one-liner: an object slides apart along one line, then its parts are named one after another
use-when: a line says something has parts, layers or steps, and the order matters
formats: [short, showcase, guide]
engine: remotion
beat-synced: optional
duration: 72 frames apart, then a new name every 36 to 38 frames, at 60 fps
energy: medium
verdict: approved
verdict-note: built twice in one silent 30 s test film; approved by the user on 17 Dec 2026, not yet in a published video
learned: 2026-12
code: kits/stage-3d-looks.tsx
rules: [H3, L6, M6]
related: [cut-open, lifted-copy, layer-panel-in-place]
---
## Intent

Space between the parts makes each one a thing of its own, and one shared line keeps them a whole. The names come after the
move, never during it. Seen at Jared Owen (about 1.4 s apart, then a slow turn) and, with one layer tinted at a time, at
Branch Education.

## Core motion

- Every part moves along the same line by its own distance, on one `arrive` curve, 72 frames. Order never changes.
- **lifeline**: no two parts may overlap on screen when it is open. Check a still at the end before timing anything.
- The camera starts pulling back 28 frames before the parts move, or they fly through the caption. It lifts to about 17 degrees so discs read as discs, and puts the stack left of the
  centre. The names need the right side.
- Then the camera turns slowly, 20 to 30 degrees, while the names land.
- A name lands when its part lights up: 8 frames up, about 30 on, 8 down. The name stays.
- Close it again on `travel`, 40 frames, before the next idea.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| camera pitch | 14 to 21 deg | under 10, flat parts vanish into lines |
| names | 3 of the parts, not all | five names on a phone are a spec sheet |
| name size | 58 to 60 px on 1080 | smaller fails on a phone |
| subject shift | about 9% of the width to the left | centred, long names leave the safe zone |

## Sound

None needed. If the voice says the names, land each name on its word.

## Traps

- In a tall frame the open stack runs into the caption. Work back from the caption's bottom edge, then set distances.
- A part hidden inside a ring (an iris in its sleeve) still counts as overlapping. Give it its own gap.
- Check every name against the real thing. The first version called the last lens but one "rear glass".
- Names beside the caption need a lower line than the part, or they collide with it.

## Never

- No bounce at the end of the move on product parts (M6).
