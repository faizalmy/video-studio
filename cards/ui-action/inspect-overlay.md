---
name: inspect-overlay
one-liner: a design-tool inspection walks one UI card layer by layer, selection, padding, gaps and size all drawn from measured geometry
use-when: a showcase that proves a component is carefully built (spacing, sizing) rather than just pretty
formats: [showcase, reel]
engine: remotion
beat-synced: no
duration: about 10 s; 24-frame intro, 52 frames per stop, 70-frame lift
energy: low
verdict: approved
verdict-note: real measured spacing reads as craft without a word of narration
learned: 2026-11
code: templates/inspect-overlay/src/Inspect.tsx
rules: [H7, H5, M6, M2, S1, S5, L4, L6]
related: [pointer-press, follow-cam, tilted-plane-push, shotcraft:autolayout-gap-dial, shotcraft:scan-bracket-sweep]
---
## Intent
Inspecting a card the way a designer would (select, see the padding hatch, the gaps, the child outlines, the fill
width) shows the craft that a plain screenshot hides. The pointer clicks from the outer layer inward; the selection
glides to each layer and the camera follows a moment later. At the end the overlay lifts and the card turns to its
light theme as the camera pulls back: the clean result after the proof.

## Core motion
- Stops are the `targets` in `inspect.json`, outer to inner, all measured from the running page by `capture.py`.
- **lifeline**: `LEG` (52 frames per stop). Inside it: the pointer flies 16 frames (swift ease, a slight bow), the
  camera moves 20 frames starting 2 frames later, the click lands at leg start + 22, the selection box glides 12
  frames, then the values come in.
- Camera ease bezier(0.55, 0, 0.18, 1), with a 6% scale dip mid-move between stops; close-ups at up to 2.9x, sized so
  the layer plus its labels fits.
- Lift: overlay out over 8 frames, light card in over 14 as one whole layer, pull back to the overview over 26 frames
  from `END + 10`, then a 1.2% push over 34 frames.

## Parameters
| param | value | feel when you change it |
|---|---|---|
| `LEG0` | 24 f intro | shorter: the card is not read before the first click |
| `LEG` | 52 f per stop | under ~40 f the values cannot be read (M2) |
| `FLY` | 20 f camera move | faster cuts the follow feel |
| click | leg start + 22 | earlier clicks before the camera settles |
| close-up | min(2.9, fit with 70 / 90 px label room) | more zoom clips labels (L6) |
| colours | selection #0D99FF, gaps #F24822 (light look #E2248F) | keep the tool's own colours so it reads as inspection |
| stops | 3-5, outer to inner | more stops become a tour, not a proof |

## Sound
One real switch click per stop at volume 0.42, pinned 2 frames early so it sounds 1 frame before the press bottoms
out. No music bed.

## Traps
- A row with `justify-between` or an auto margin measures as a big odd gap nobody set: skip it as a stop.
- Right padding is labelled only when it differs from the left; offsets only on a vertical stack of 2 or more.

## Never
- Type a value into `inspect.json` by hand (H7).
- Spring overshoot on the card (M6); blend the light flip background separately from the card.
