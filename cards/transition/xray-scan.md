---
name: xray-scan
one-liner: a line of light passes down an object and leaves its X-ray behind, the inside stays solid
use-when: a line says what is inside something the viewer only knows from outside
formats: [short, showcase, guide]
engine: remotion
beat-synced: optional
duration: 30 frames down, hold 2 s, 28 frames back, at 60 fps
energy: high
verdict: approved
verdict-note: built once, in a silent 30 s test film; approved by the user on 17 Dec 2026, not yet in a published video
learned: 2026-12
code: kits/stage-3d-looks.tsx
rules: [L5, H3, M7]
related: [cut-open, pull-apart]
---
## Intent

The viewer sees the same object before and after, in the same place, so the inside belongs to something they know. The
line shows the change happening, which a plain fade does not. Seen as a 0.33 s cross-fade in one Kurzgesagt Short; the
scan line is ours.

## Core motion

- Show the solid object first, at least 2 s, lit and in colour.
- `scanPlanes()` gives two opposite planes: `below` goes on every solid material, `above` on every `ghost()` one.
  Move them with `at(height)`, on `travel`, 30 frames from above the top to below the bottom.
- **lifeline**: the line leans 0.19 rad (about 11 degrees). Level, it wipes a flat top in one frame and reads as a glitch.
- `ScanRing` sits on the same height, so the light and the change are one thing.
- The room goes dark on the same curve. Light edges need a dark stage.
- Put it back the same way before the next move, or fly on into the inside.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| duration | 30 frames | under 20 nobody sees the line, over 45 it drags |
| lean | 0.19 rad | 0 pops on flat tops, over 0.4 looks like a blade |
| shell strength | edges 0.75, faces 0.05 | brighter faces turn it into fog and hide the inside |
| inside | solid, own colours, a little lit | if the inside is also see-through there is nothing to find |

## Sound

One soft airy pass from the user's own files, its loudest point where the line crosses the middle. None is fine.

## Traps

- Fading the solid with `alphaHash` looks like blowing sand. Plain transparency shows its back walls. Cut it, do not fade it.
- Idle planes must be parked with `at(CUT_OFF)`. Left at the top, they cut off parts that rise later.
- The dark caption strip swallows the top of a see-through object. Move it down about 90 px for this beat.
- Overlapping shells add up. With more than about four walls in line the middle burns white.

## Never

- Never show an inside that is not really like that without saying it is simplified (H4).
