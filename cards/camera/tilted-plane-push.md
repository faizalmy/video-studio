---
name: tilted-plane-push
one-liner: a live UI block lies on a tilted plane and the camera holds each framing, pushing in slowly, moving only between pieces
use-when: a 40-60 s showcase of one UI block where each piece shows one UI or UX detail
formats: [showcase]
engine: remotion
beat-synced: no
duration: 1.6 s per camera move, pieces of 1.6-5 s, 0.12 s dip between pieces
energy: low
verdict: approved
verdict-note: held framings with a slow push read calmly; following the cursor and depth of field did not
learned: 2026-10
code: templates/tilted-plane-block
rules: [C3b, M2, M6, M11, H3, H7, L3]
related: [follow-cam, wander-drift, inspect-overlay, dot-cursor, shotcraft:steep-tilt-glide, shotcraft:graze-face-tour]
---
## Intent

The block fills the frame on a plane tilted a few degrees, so it reads as an object, not a screenshot. Each piece
frames one detail (a row hover, a header menu, a side sheet) and holds that framing while a slow push keeps it alive.
The camera only travels between framings, and pieces hand over by dipping through the card colour, so nothing chases
the cursor.

## Core motion

- A shot is `{t, c, s, rx, ry, rz, cut}` in take time and take px: `c` lands on frame centre at scale `s`.
- Between shots the camera eases over `MOVE = 1.6` s with `bezier(0.45, 0, 0.2, 1)`; scale is interpolated in log
  space so zooms feel even; rx, ry, rz lerp.
- The first shot of each piece is `cut: true`: it lands at once, hidden by the dip.
- **lifeline**: while a framing holds, the scale grows `1 + 0.012 * seconds held`, so no shot is ever dead still and
  none ever drifts fast.
- Each piece dips through the card colour over `FADE = 0.12` s at both ends.
- Plane: `perspective: 2200`, rotateX/Y/Z on a preserve-3d layer; a radial vignette (transparent 55% to the page ground)
  lets the far edges fall into the background.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| `MOVE` | 1.6 s | under ~1 s the camera reads as nervous; over 2.5 s pieces lose their action |
| hold push | 0.012 per second | 0 goes dead (M11); over ~0.03 it becomes a zoom the viewer notices |
| move ease | `0.45, 0, 0.2, 1` | |
| `FADE` | 0.12 s | longer turns a run of close-ups into a slideshow |
| sample tilts | close-up `rx 16, rz -5`, then a move to `rx 12, ry 6`; whole block flat | over ~20 deg tilt, small text stops reading |
| sample scales | whole `s 0.44`, wide `s 0.5` | |
| frame | 1920 x 1080, 60 fps | |

## Sound

The take's own clicks at 0.6, pinned by peak (PEAK 0.04 s); a layer's own sound only for a layer that opens or
closes. No tick per letter on the cards, no sound per hover (S1, S2).

## Traps

- Depth of field: every blur value tried on this format was rejected; the template removed the blur pass (ledger C3b).
- A camera that followed the cursor continuously was "too fast" (C3b); hold framings and push.
- A dated end card went stale; the last piece cuts straight to the brand end card.
- Captions riding near the cursor were rejected; captions sit in a fixed bottom band.

## Never

- Never aim the camera at demo data; frame the UI pattern (H5).
- No spring overshoot on the plane or the push (M6).
- Grain, if any, stays behind the UI (L3).
