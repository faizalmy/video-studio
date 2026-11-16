---
name: typed-span
one-liner: text types in at a steady rate that is solved to fill an exact span, with a caret and no reflow
use-when: a prompt, a command or a short line that must start and finish on chosen frames
formats: [promo, reel, brand-film, guide, short]
engine: remotion
beat-synced: optional
duration: exactly start to end (for example two beats)
energy: low
verdict: approved
verdict-note: typing that finishes on its beat and never shifts the layout
learned: 2026-11
code: kits/typed.tsx
rules: [M9, H3, S2]
related: [chat-composer-send, sharpen-words, line-into-file, shotcraft:typewriter-moves]
---
## Intent
Typing shows a thing being made by hand. The span types at an even speed that is computed from its window, so the
last character lands on the frame you chose instead of wherever a fixed rate happens to stop. The untyped rest of the
text is laid out invisibly from the start, so wrapped lines never hop while it types.

## Core motion
- **lifeline**: `end`. With `end`, rate = text length / ((end - start) / fps) characters per second; without it, `cps`.
- Characters shown = floor((frame - start) / fps * rate), clamped to the text length.
- The caret (3 px wide, 1 em tall, radius 2) is solid while typing; once done it blinks every half second.
- The remaining text sits after the caret with `visibility: hidden`, reserving its width and lines.

## Parameters
| param | value | feel when you change it |
|---|---|---|
| `end` | `start + 2 * clock.T` (two beats) | shorter than ~10 chars per beat reads frantic |
| `cps` | 28 when no `end` | fixed rates land off the beat |
| `caret` | on | off: the typing loses its "live" read |
| `caretColor` | `#121311` (ink) | a bright caret becomes an accent splash |
| blink | `fps / 2` frames per phase after done | faster blinks read as an alert |

## Sound
Promos may lay a quiet close-mic keyboard tick bed under the typing, trimmed to the span (S2). Brand films follow
their brand file. No typewriter clacks or bells.

## Traps
- In music-led films free-timed typing was rejected: type in a burst on each kick, then steady letters that never
  stop before the next kick (M9). Chain several `Typed` spans per kick for that.
- Typing a line nobody can read in time: budget about a beat per 10-12 characters before the hold.

## Never
- Start the typed line's container at opacity 0 waiting for the first character (H3).
