---
name: mark-build
one-liner: the prompt bar sends its line away and morphs into the mark's outline, the mark's parts drop into it, and the name settles letter by letter
use-when: the closing brand shot of a promo whose story starts from a prompt or input bar
formats: [promo]
engine: remotion
beat-synced: yes
duration: 116 frames at 30 fps, then the lockup holds (beats 92-102 at 124 BPM)
energy: high
verdict: approved
verdict-note: ended the promo by turning its own input into the logo
learned: 2026-10
code: templates/promo-dense-ui/src/shots/BrandBuild.tsx
rules: [M6, B1, S5, C4, H4, L6]
related: [screen-wall-collapse, chat-composer-send, pointer-press, wordmark-on-beat, shotcraft:ui-to-brand-morph, shotcraft:logo-shrink-wordmark-lockup]
---
## Intent

The promo's recurring object, the prompt bar, becomes the logo. The pointer sends the line one last time, the line
flies off, and the empty bar reshapes into the outline of the mark's own bar; then the solid parts drop into the
outline with weight, the mark steps aside and the name settles in. The brand is literally built out of the product's
input.

## Core motion

- Frame 6: the send button presses (2-frame down, 5-frame up); the typed line accelerates off to the upper right over
  11 frames with `bezier(0.5, 0, 0.9, 0.55)`: +760 px x, -420 px y, -9 deg, blur up to 6 px.
- **lifeline**: from frame 10 one spring (damping 15, stiffness 95, mass 1) drives the bar's x, y, width, height and
  radius from the 1180 x 132 px r 22 prompt bar to the outline of the mark's bar; its fill fades out and its border
  grows to the mark's stroke. The same outline is the opener's collapse target (a match cut).
- Frame 38: the bar's fill drops in from 300 px above; frame 48: the dot follows. Each drop is a spring (damping 13,
  stiffness 120, mass 0.9) that stretches with speed (`sx 1 - 0.09k`, `sy 1 + 0.14k`) and squashes on landing, with up
  to 3 px motion blur.
- Frame 56: the mark slides left into the lockup over 9 frames (`swift`).
- Name: from frame 63 one letter every 2.2 frames, each over 9 frames (`snappy`): scale 1.6 to 1 about its baseline,
  blur 14 to 0. Domain rises 18 px from frame 66 over 12 frames. Holds from frame 78.
- `start` skips into the build: the early brand flash opens at frame 38 with the outline already drawn.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| morph spring | damping 15, stiffness 95, mass 1 | lower damping wobbles the outline |
| drop spring | damping 13, stiffness 120, mass 0.9, 300 px fall | a longer fall reads cartoonish |
| stretch / squash | 0.09 / 0.14 per unit of speed | more turns the parts into jelly |
| beats | send 6, morph 10, fill 38, dot 48, shift 56 | |
| letters | 2.2 frames apart, 9 frames each, scale 1.6, blur 14 | |
| bar | 1180 x 132 px, r 22 | |

## Sound

A click on the send (frame 6), a swish on the morph (frame 20), the mark hit as the fill lands (frame 44), each
pinned by peak (S5). The bed stops 4 frames before the shot and comes back with the mark hit.

## Traps

- The springs overshoot on purpose: this is a brand moment, not product UI, so M6 (no overshoot on product UI) does
  not bind it; keep the prompt bar itself on eased curves while it still reads as UI.
- The name's width is estimated from its length; an unmeasured wordmark leaves the lockup off-centre (L6).
- An outline that is not pixel-equal to the opener's collapse target shows a jump at the brand flash.

## Never

- No extruded, spun or wireframed mark; flat only (C4).
- The name and domain are the brand's own, verbatim (H4).
