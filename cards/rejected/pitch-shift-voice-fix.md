---
name: pitch-shift-voice-fix
one-liner: pitch-shifting or time-shifting a voice take to calm its delivery
use-when: never; listed so it is not tried again
formats: [guide, short, promo]
engine: any
beat-synced: no
duration: n/a
energy: low
verdict: rejected
verdict-note: the shifted take sounded robotic
learned: 2026-09
code:
rules: [V5, V1]
related: [sentence-patch-voice]
---
## Intent
Fix an over-excited or oddly pitched line without paying for another generation.

## What was tried
Shifting the take's pitch (and its onset) with a pitch-shift algorithm until it sounded calmer.

## Do instead
- Regenerate the whole beat with a calmer delivery tag (V5), warm, with the previous beat's last sentence as a
  primer that is cut off afterwards (V2).
- Regenerate whole beats, never patches (V1); verify with Whisper and by ear (V3).

## Never
- Pitch-shift or speed-shift a voice take to change its delivery.
