---
name: layer-panel-in-place
one-liner: one white app panel on a grey canvas changes in place, cell by cell, while a camera that never stops pushes onto the part being talked about
use-when: a narrated explainer of one interface built from captured UI layers instead of a screen recording
formats: [guide, short]
engine: remotion
beat-synced: no
duration: a whole beat or section; each cell change about 16 frames plus 2 per row
energy: low
verdict: approved
verdict-note: one panel that changes in place keeps the viewer oriented through every state
learned: 2026-10
code: [templates/layer-explainer/src/kit/States.tsx, templates/layer-explainer/src/kit/Morph.tsx, templates/layer-explainer/src/kit/Panel.tsx, templates/layer-explainer/src/kit/anim.ts]
rules: [C1, C5, M2, M11, H7, L2, R6]
related: [spoken-word-highlight, wander-drift, follow-cam, tilted-plane-push]
---
## Intent
Cutting between screenshots of each state makes the viewer re-find everything. Here there is one object: a white
panel holding the real component, captured as layers in numbered teaching states. The table changes where it
stands (chips grow in, numbers slide to their alignment, a popup rises out of the panel), the card's height eases
only during a change, and the camera keeps breathing and pushes onto whatever the voice is on.

## Core motion
- `States`: states as `[frame, layer]`; each fades in over the one before (14 frames) while the one below fades out,
  so two tables never stack visibly.
- **lifeline**: `CellMorph`, cells change one by one, never a whole-table crossfade. Per row (2 frames apart, top to
  bottom) the old cell travels `push` px and fades by 55% of the move; the new one arrives from where the old text
  sat, fading in from 15% to 60% and sharpening from 4 px blur, over 16 frames (settle ease). The `States` swap lands
  at `morphEnd`, under the finished cells, so it is invisible.
- `heightOf`: the card holds its height while a state shows and eases to the next height half a fade late.
- Camera keys: `{at, rect, fill, tilt}`; fill 0.8 to 1 of the frame, tilts of about 4-5 deg / -3 deg; a pre-roll
  `bleed` pose shows the panel rising from the bottom edge tilted 24 deg under a section card.
- `wander`: the camera never stops, about 34 x 20 px, 1.4% scale, 0.5-0.7 deg tilt, on periods 233 / 307 / 271 /
  389 / 347 frames that never line up.

## Parameters
| param | value | feel when you change it |
|---|---|---|
| state `fade` | 14 f | shorter flashes; longer shows two tables |
| morph `stagger` | 2 f per row | 0 crossfades the column; more reads as a wave |
| morph `dur` | 16 f, settle ease | longer stalls the narration |
| `push` | 30 px (chips), 110 px (numbers to the right edge) | must match the real distance the content moves |
| camera `fill` | 0.8 whole panel, 0.95-1 on a part | full fill on the whole panel leaves no canvas |
| `drift` | 1 (wander on) | 0 holds dead still; only on purpose |
| capture | 3x, same row height in every state | uneven rows make cells jump in the morph |

## Sound
None; the voice carries a guide (M4).

## Traps
- Popups captured with the page around them crossfaded as a box; capture the control alone (everything else
  `visibility: hidden`) as a cut-out.
- A 3D swing at every cut was rejected for screen Shorts (C1); keep tilts small and keyed to the story.

## Never
- Assemble a fake page of loose oversized cards for the panel (L2); capture the real component in its own shell.
- `Math.random()` in the wander or any morph (R6).
