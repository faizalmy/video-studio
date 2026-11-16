---
name: slot-counter
one-liner: a number rolls in like a slot reel, each digit column spinning with a vertical streak and landing left to right
use-when: one real figure that deserves a beat of its own (a count, a size, a percentage)
formats: [promo, reel, brand-film]
engine: remotion
beat-synced: yes
duration: spin two beats; columns land an eighth note apart, the last on `end`
energy: medium
verdict: approved
verdict-note: the number lands as an event without a cartoon effect
learned: 2026-10
code: kits/slot-roll.tsx
rules: [B1, M2, W3, S3]
related: [kick-bump-hold, typed-span, shotcraft:pill-slot-cycle, shotcraft:gauge-readout-moves]
---
## Intent
A figure that just appears is easy to miss; a figure that rolls and stops makes the stop the moment. Every digit
column spins down and settles on its digit, left to right, so the number reads as it locks. Commas, plus signs and
units stay still on the text baseline, so only the digits move.

## Core motion
- Each column scrolls a strip of 0-9 (plus a wrap 0) and lands on its digit with cubic-out easing.
- **lifeline**: `end`, the frame the last digit lands. Put it on a beat; every other column is solved back from it.
- Column k lands at `end - (digits - 1 - k) * gap`; spinning starts `spin` frames before `end` (at least 1 frame
  before its own landing, so long numbers still spin).
- Column k travels `d + 10 * (spins + k)` steps, so later columns spin further and land last.
- While moving, a vertical-only blur (SVG `feGaussianBlur` with `0 n`) scales with speed, capped at strength 9
  (std dev 18 px); a landed digit is sharp.
- Each column is masked top and bottom (transparent, solid from 14% to 86%) and clipped to its width.

## Parameters
| param | value | feel when you change it |
|---|---|---|
| `end` | a beat frame | off the beat, the stop feels late |
| `gap` | 7 frames (an eighth note: `clock.T / 2`) | 0: all digits stop at once; larger: a slow cascade |
| `spin` | 29 frames (two beats: `2 * clock.T`) | shorter reads as a glitch, longer as waiting |
| `spins` | 2 full turns before the first digit | more turns only add blur time |
| streak | blur = min(\|speed\| * 7, 9) steps | higher smears the digits beyond a reel feel |
| edge mask | 14% / 86% fade | a hard edge makes the strip look clipped |
| `locale` | `en-US` | sets the separators the column skips |

## Sound
None, or one soft impact on `end` if the number carries the beat. No ratchet or reel clicks (S3).

## Traps
- Set `lineHeight` on the parent: the strip moves in `lh` units, so a missing line height misaligns digits.
- Exact catalogue counts go stale; round them down first ("more than 500", W3).
- Holding less than a beat after `end` meant nobody read the number (M2).

## Never
- A ticking or mechanical sound under the spin (S3).
- A number from a product's demo UI as content (H5).
