---
name: voice-word-build
one-liner: on-screen lines build word by word as the voice says each word, small and grey, then settle to ink
use-when: Short or list-video text that repeats what the voice says, centred, between captures
formats: [short]
engine: remotion
beat-synced: no
duration: per word 14 frames to settle; the line follows the voice
energy: medium
verdict: approved
verdict-note: text that arrives with its spoken word keeps the eye and the ear together
learned: 2026-10
code: templates/list-short/src/Kit.tsx
rules: [B7, M11, H3, K1, L4, W7]
related: [sharpen-words, fanned-deck, shorts-caption-empty-spot, spoken-word-highlight]
---
## Intent
In a Short the voice leads. Each on-screen word appears on the frame the voice says it, so reading and hearing stay
in step and the screen never runs ahead of the narration. Words open their own width, so the centred line grows and
recentres as it builds, and every word passes from a pale grey to ink so the newest word is the one being said.

## Core motion
- Word times come from the voice: `words(n).times(text, at)` matches each token to the next 6 spoken words; a token
  the voice skips lands `gap` (5) frames after the one before, never closer than 2 frames.
- **lifeline**: the anchor phrase, `words(n).at("phrase")`. It throws when the phrase is not in the voice, so a
  script change fails the build instead of leaving a move floating.
- Width opens over 9 frames (grid `fr` 0 to 1, glide ease); the line recentres as it grows.
- Colour mixes from pale to ink over 14 frames; opacity 0 to 1 over the first 3 frames only.
- Each word rises `size * 0.16` px and scales 0.9 to 1 from 50% 80%.
- `bar: true` sets a whole line (a command) on an ink bar revealed by a clip wipe over 11 frames.

## Parameters
| param | value | feel when you change it |
|---|---|---|
| `size` | 66 default; 132 / 108 / 88 in titles | under ~5% of frame height fails phone reading (L4) |
| `gap` | 5 frames when no voice time | larger drifts behind the voice |
| settle | 14 f colour, 9 f width, 3 f opacity | a long opacity ramp makes words late and faint |
| rise | 0.16 em, scale 0.9 to 1 | more reads as bouncing |
| tracking | -0.028 em bold, -0.022 em regular | tighter crushes big type |
| bar wipe | 11 f, glide | slower makes the command wait on its word |

## Sound
A snap on a command bar's word at most; the voice carries the rest (S1).

## Traps
- A word not yet said is not mounted at all. For a hook line that must be readable on frame 0, use the hook's
  karaoke text (whole line shown, the spoken word on an ink bar) instead.
- Whisper writes numbers as digits; anchor on a neighbour word.
- Lines must stay inside x 140-940 and y 220-1440 on the 1080 x 1920 frame.

## Never
- Build words from demo data in the captures (H5); the text is the script.
- Em dashes in on-screen lines (W7).
