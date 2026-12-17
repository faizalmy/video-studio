---
name: scale-dive
one-liner: the camera flies into a small spot until one colour fills the frame, and the next, smaller world opens inside it
use-when: a line goes from a thing you can hold to something too small to see, or back out
formats: [short, showcase, brand-film]
engine: remotion
beat-synced: optional
duration: 44 frames in, about 10 frames of one colour, 30 to open, at 60 fps
energy: high
verdict: approved
verdict-note: built once in each direction, in a silent 30 s test film; approved by the user on 17 Dec 2026, not yet in a published video
learned: 2026-12
code: kits/stage-3d.tsx
rules: [M7, H4]
related: [field-pull-back, lifted-copy, logo-to-site-zoom]
---
## Intent

A cut to a close-up says "here is another picture". A dive says "this is inside that". Seen twice at Branch Education and,
with plain cuts, at Kurzgesagt.

## Core motion

- Name the spot before you leave ("sensor"). Without it the new world is just coloured tiles.
- Aim at one real spot: where the beam lands, the middle of a lens. Distance shrinks by ratio, on a curve that only speeds
  up (`t ^ 2.2`), 44 frames.
- For the last 17 frames the air takes one colour from the scene (`Look.air`: start to 0, depth to 0.5), until nothing else is left.
- **lifeline**: swap the two scenes inside that colour, and let the air open slowly again, about 32 frames. The colour must
  arrive before the swap and leave after it. Switching it on the swap frame is a visible jump.
- The new world starts close and pulls back on `arrive`, 70 frames, so the speed carries through.
- A ring of movement running outward through the new field says "you have arrived".
- Way back: fly into something that looks like the thing you come out of. Tiny glass lens in, big glass lens out.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| frames of plain colour | up to 10, with the next world already showing faintly in the last few | 12 fully plain ones looked like a missing scene, 0 is a cut |
| fill colour | the light or the stage of the next shot | white reads as a flash, black as an ending |
| caption | none from the dive to the opening | words over plain colour look lost |

## Sound

One rising breath of air cut off where the new world opens, if the mix has room.

## Traps

- Do not build both scales in one scene. A camera that moves 1000 times closer breaks depth and blur. Build two, swap them.
- The dark strip behind captions must fade out during the dive, or it stands there as a hard band.
- Coming out right in front of something, thin the fog out (`air.amount`). Moving it back clears it in three frames, which
  reads as a flash cut. Start the camera slowly there too (`travel`, 62 frames).

## Never

- No dive without saying the real size in words or with a measuring line (H4). The viewer cannot guess it.
