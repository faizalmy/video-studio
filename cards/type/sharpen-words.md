---
name: sharpen-words
one-liner: a line lands word by word, each word rising a little and sharpening from a blur through grey to full ink
use-when: a short title or tagline that must read as composed, landing on the music grid
formats: [brand-film, reel, promo]
engine: remotion
beat-synced: yes
duration: one word per sixteenth note; each word settles in 12 frames, leaves in 7
energy: low
verdict: approved
verdict-note: words that sharpen into place read as written, not faded in
learned: 2026-11
code: kits/sharpen-words.tsx
rules: [M9, H3, L5, W7]
related: [voice-word-build, typed-span, wordmark-on-beat, shotcraft:blur-slide]
---
## Intent
One line of brand text arrives as a sequence of small landings instead of one block. Each word comes up a third of
an em out of a heavy blur, passes a faint grey and settles in ink, so the eye reads the words in order and the line
feels typeset on the beat. The layout is fixed from frame 0 (every word already holds its slot), so nothing reflows
while it builds.

## Core motion
- Word i starts at `delay + i * step`; **lifeline**: `step`, a sixteenth note (`clock.T / 4`). Faster blurs words
  together, slower stops reading as one line.
- Over its first 10 frames the word's blur eases 12 px to 0 (cubic out); over 12 frames it rises 0.32 em to 0.
- Opacity runs 0, 0.32 at frame 3, 1 at frame 12, so the grey stage is visible for a few frames.
- With `out`, each word lifts 0.25 em, blurs back to 12 px and fades over 7 frames, one frame after the word before.
- `floor > 0` keeps words that have not landed faintly readable, for a line that must be on screen at frame 0.

## Parameters
| param | value | feel when you change it |
|---|---|---|
| `step` | 3.6 frames default; `clock.T / 4` on a grid | lower: words smear into one fade; higher: a list, not a line |
| blur in | 12 px to 0 over 10 f | more: the line looks out of focus too long |
| rise | 0.32 em over 12 f, cubic out | bigger rises read as bouncing type |
| opacity | 0, 0.32 @ 3 f, 1 @ 12 f | skipping the grey stage makes it a plain fade |
| `out` exit | 0.25 em lift, 12 px blur, 7 f, 1 f stagger | a slower exit fights the next shot's entry |
| `floor` | 0 (or ~0.15-0.25 for frame-0 lines) | 0 on a hook line hides words at the start (H3) |

## Sound
None per word. If the line opens a section, one impact pinned by its peak on the first word's beat.

## Traps
- A tick or swish per word turned the build into noise (S1).
- Putting the line on a first frame with `floor = 0` left an empty frame: words not yet landed are invisible.

## Never
- Colour one word with a saturated accent; emphasis is a tonal step (L5).
- Write the line yourself; brand lines are copied verbatim (H4).
