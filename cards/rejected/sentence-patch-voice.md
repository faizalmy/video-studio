---
name: sentence-patch-voice
one-liner: splicing one regenerated sentence into an existing voice take
use-when: never; listed so it is not tried again
formats: [guide, short, promo]
engine: any
beat-synced: no
duration: n/a
energy: low
verdict: rejected
verdict-note: the patched sentence sounded like a different speaker
learned: 2026-09
code:
rules: [V1, V2]
related: [pitch-shift-voice-fix]
---
## Intent
Fix one wrong sentence cheaply by regenerating only that sentence.

## What was tried
One sentence regenerated on its own and cut into the original take at the sentence boundary.

## Do instead
- Regenerate the whole beat in one call (V1); each call is a separate performance.
- Generate warm: send the previous beat's last sentence as a primer in the same call, then cut it off (V2).
- Keep the old take's length; fill a shortfall with script words, not silence (V6).

## Never
- Mix sentences from different generations inside one beat.
