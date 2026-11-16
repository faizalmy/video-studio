---
name: send-wash
one-liner: right after a prompt is sent, the next shot arrives inverted, recoloured and smeared, and clears to the real UI in 16 frames
use-when: a promo moment where an action (send, run, generate) produces a new screen
formats: [promo]
engine: remotion
beat-synced: yes
duration: 16 frames to clear at 30 fps (12 for a wash in or out elsewhere)
energy: medium
verdict: approved
verdict-note: read as the screen being made, not as a filter, at 16 frames or less
learned: 2026-10
code: [kits/take.tsx, kits/fx.tsx, templates/promo-dense-ui/src/Promo.tsx]
rules: [M1, B1, L5, S5, H3]
related: [chat-composer-send, pointer-press, screen-wall-collapse, mosaic-break, shotcraft:white-flash-logo-simplify-cut]
---
## Intent

The send is a cause and the new screen is its effect. Instead of a hard cut, the incoming shot is born as a pale,
inverted, colour-washed smear of itself and resolves into the real UI, so the viewer sees the screen form out of the
send. A spray of small glyphs over the wash gives the moment a brief "working" texture.

## Core motion

- `washFilter(k)`: `invert(0.9k) hue-rotate(160k deg) saturate(1 + 2.6k) contrast(1 - 0.25k) blur(26k px)`.
- `WashTint(k)`: four soft colour spots laid over the inverted frame in `color` blend at opacity `min(1, 1.3k)`, so
  the shot's own light and shape stay and only the hue changes; it must share the stacking context of the image.
- **lifeline**: wash in at the start of the incoming shot, `k = 1 - out(t)` over `wash[0] = 16` frames (`out` =
  `0.22, 1, 0.36, 1`).
- The incoming shot then settles into a floating window: scale 1 to 0.8 over frames 30-48 (`snappy`).
- Glyph spray overlay, 48 frames after the cut before it, for 30 frames: 16 glyphs born over frames 0-18 and up to 6
  real fragments at 0.7 opacity.
- Wash out (end of a shot): `k = exit(t)` over `wash[1]` frames, e.g. 12 on the rows shot, 10 on the last window.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| clear time | 16 frames | over 16 the wash reads as a colour grade, not a transition |
| invert | 0.9 at full | 1.0 gives a harsh photo negative |
| hue shift | 160 deg | |
| blur | 26 px at full | less shows the invert as a glitch |
| tint stops | four spots and a base, dimmed | saturated stops read as a candy gradient |
| window settle | 1 to 0.8, frames 30-48 | |

## Sound

The send click on its frame (0.55), a short tick bed under the typing before it. No separate whoosh for the wash.

## Traps

- A wash held past 16 frames stops being a transition; the template allows it only across a cut, never as a background.
- The tint must sit in the same stacking context as the image it tints, or the `color` blend has nothing to blend with.

## Never

- Never a resting wash or tinted background; at most 16 frames.
- No glow or saturated colour splash (L5).
