---
name: shorts-caption-empty-spot
one-liner: big heavy white Shorts captions, one or two balanced lines, set at the emptiest height of the real frame with one key word marked
use-when: any vertical Short with a voice
formats: [short]
engine: remotion
beat-synced: no
duration: per chunk, from its first word to the next chunk (12-frame hold at the end)
energy: medium
verdict: approved
verdict-note: placing captions where the frame is empty kept the UI readable
learned: 2026-10
code: [kits/captions.tsx, scripts/captions.py]
rules: [K1, L4, H3, H5, W7, L5]
related: [voice-word-build, spoken-word-highlight, layer-panel-in-place]
---
## Intent
Shorts are watched muted as often as not, so the caption carries the line. It is set big and heavy for a phone, in
short chunks timed to the voice, and it sits where the shot leaves room instead of a fixed lower third that covered
the very UI the Short is about. One word per chunk, the word the line is about, is marked with a tonal step.

## Core motion
- `scripts/captions.py` turns word times into chunks: break at punctuation, a phrase over 4 words splits in half, a
  lone word joins the chunk before it, at most one key word per chunk. A chunk shows until the next one when the gap
  is under 12 frames, else 8 frames past its last word.
- **lifeline**: `top`, the emptiest height inside the L4 safe area (y 220-1440, x 140-940 on 1080x1920), measured:
  render 3-5 stills, slide a caption-height band down the safe area, score how busy each band is, take the calmest
  (prefer its lower band, about y 1250-1440, on a tie). Keep it for the whole shot; move only on a cut.
- The frame 0 hook is a separate title line; the caption track starts with the voice.
- `CaptionTrack` shows the current chunk centred between gutters with balanced wrapping; it rises 10 px over 6
  frames and is fully opaque from its first frame (no fade-in).
- Legibility: a dark stroke at 5% of the type size, painted under the fill.

## Parameters
| param | value | feel when you change it |
|---|---|---|
| `size` | 112 px on 1080 wide (104-128) | under ~5% of frame height fails phones (L4) |
| weight / leading | 800, 1.05, tracking -0.01 em | lighter weights vanish over busy UI |
| `gutter` | 140 px each side (the safe area's x 140-940) | narrower runs into the platform's own buttons |
| `stroke` | 5% of size, rgba(0, 0, 0, 0.55) | heavier reads as a meme caption |
| `keyColor` | the brand file's Captions key word; else a tonal step (default #d9d9d9) | a saturated colour only when the brand or profile asks for it |
| rise | 10 px over 6 f | a fade-in hides the first word (H3) |
| chunk | 1-4 words, prefer 2-4, one or two lines | three lines cover the shot |

## Sound
None.

## Traps
- A fixed lower-third spot covered the UI being demonstrated; it was replaced by measuring the empty band (K1).
- Captions that jumped height between chunks read as broken; one spot per shot.
- Keep clear of the platform's title, buttons and progress bar.

## Never
- Key words or caption text taken from demo data in the footage (H5).
- Em dashes in caption text (W7).
