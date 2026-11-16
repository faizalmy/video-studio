---
name: half-beat-block-crops
one-liner: cutting between UI blocks or crops every half beat
use-when: never; listed so it is not tried again
formats: [promo, reel, brand-film, short, showcase]
engine: remotion
beat-synced: yes
duration: n/a
energy: high
verdict: rejected
verdict-note: blocks cut every half beat could not be seen
learned: 2026-11
code:
rules: [M2, M1]
related: [window-cut-ladder, whip-macro-crop, mosaic-break]
---
## Intent
Match a fast bed with fast cuts and show many blocks in little time.

## What was tried
A run of block crops and screens, one per half beat, so the cuts kept pace with the hi-hats.

## Do instead
- A block or screen gets at least 3 beats: 2 of action, 1 of hold (M2). A settled frame holds at least 1 beat
  before the next change.
- Show fewer blocks; one move per narration fragment, each ending in a visible result (M1).
- For energy, let one cut ladder run on the beat once (window-cut-ladder), not the whole film.

## Never
- Half-beat cuts between things the viewer is meant to read.
