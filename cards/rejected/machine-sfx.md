---
name: machine-sfx
one-liner: ratchet, servo and gear sounds under mechanical-looking UI motion
use-when: never; listed so it is not tried again
formats: [promo, reel, brand-film, short, showcase]
engine: any
beat-synced: no
duration: n/a
energy: medium
verdict: rejected
verdict-note: machine noises made clean UI motion sound like a toy
learned: 2026-10
code:
rules: [S3, S2]
related: [slot-counter, kick-bump-hold, screen-wall-collapse]
---
## Intent
Make a rolling counter, a dial or a snapping layout feel physical.

## What was tried
Ratchet clicks under a rolling number, servo whirs under moving panels, gear-like ticks on snaps.

## Do instead
- Keep mechanical-looking moves silent and let their landing frame do the work.
- When a landing needs weight, one impact from the allowed set, pinned by its peak.
- For real interactions use the real object's sound (a mouse-button press, a switch), named concretely when
  generating (S6).

## Never
- Ratchets, servos or gear ticks on any UI move (S3).
