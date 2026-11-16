---
name: follow-cam
one-liner: the camera trails the cursor of a recorded take with a soft lag, leans in on hovers and clicks, and punches on Enter
use-when: a screen Short or a recorded walk-through where the camera has to keep a moving cursor's work readable
formats: [short]
engine: remotion
beat-synced: no
duration: whole take; lag 0.2 s, zoom lag 0.32 s, rest zoom 1.3 s per action
energy: medium
verdict: draft
verdict-note: kit is a pure function of the take's action log; not yet reviewed in a finished cut
learned: 2026-10
code: kits/follow-cam.tsx
rules: [C5, C1, B7, H7, R6]
related: [tilted-plane-push, dot-cursor, pointer-press, inspect-overlay, shotcraft:cursor-flyover, shotcraft:crash-zoom-punch]
---
## Intent

On a phone the full page is too small to read, so the camera works like a patient operator: it follows the cursor
a little late, comes in closer while the cursor rests on something, gives Enter a small push, and pulls wide on a
marked moment so the viewer sees where they are. Everything is computed from the take's own action log, so the camera
always aims at what really happened.

## Core motion

- The cursor path is replayed from the log: each hover, click, grab or drop glides to its box centre starting
  `lead = 0.62` s before the logged time, over `glideDur = 0.55` s, eased `bezier(0.33, 0.9, 0.3, 1)`.
- The camera centre follows that path through a one-pole lag: per frame `c += (aim - c) * (1 - exp(-dt / lag))`.
  **lifeline**: `lag = 0.2` s; this is the line between "operated" and "glued to the mouse".
- Zoom eases toward a target with its own lag `zoomLag = 0.32` s: `base 0.6` while travelling, `close 0.78` for 1.3 s
  after each hover or click, `fit` (whole panel) inside a `mark: wide` until the cursor next moves.
- Enter: zoom target +0.1 for 0.35 s.
- `look` offsets lean the aim toward what an action opens (a tooltip above, a popover below) from 0.3 s before the
  event to 1.5 s after.
- Returns `{c, s}`; scale the take by `s` about `c`.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| `lag` | 0.2 s | under 0.1 jitters with every cursor wiggle; over 0.4 loses the target |
| `zoomLag` | 0.32 s | shorter pumps on each click |
| `base` / `close` | 0.6 / 0.78 | a bigger gap breathes visibly on every hover |
| rest window | 1.3 s after a hover or click | |
| Enter punch | +0.1 for 0.35 s | more reads as a full-frame impact (keep those to 3, B6) |
| `lead`, `glideDur` | 0.62 s, 0.55 s | must match the recorder's own glide or the camera leads the cursor |

## Sound

None of its own; the take's clicks and keys carry it.

## Traps

- In tilted-plane showcases a camera that followed the cursor was rejected as "too fast" (ledger C3b); use held
  framings there.
- The lag filter walks from frame 0 every frame: fine under a minute, precompute for long takes.
- A `lead` that differs from the recorder's makes the frame arrive before the cursor.

## Never

- No `Date.now()` or wall-clock smoothing; the camera must be a pure function of time and the log (R6).
- Never 3D-swing the screen in a how-to Short (C1); this is a flat follow.
