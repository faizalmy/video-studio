---
name: dot-cursor
one-liner: a round dot cursor that stretches along fast moves, squashes with one ring on a press and becomes a caret to type
use-when: the brand's mark leads with a dot and the cursor should be that dot, not an arrow
formats: [brand-film, reel]
engine: remotion
beat-synced: yes
duration: follows the move; press ring about 10 frames
energy: medium
verdict: approved
verdict-note: the cursor stays the brand's own dot through every action
learned: 2026-11
code: kits/dot-cursor.tsx
rules: [M8, M9, L5]
related: [logo-dot-lead, pointer-press, follow-cam, morph-window-dot]
---
## Intent
When a brand's lead element is a dot, swapping it for an arrow to click something breaks the thread. This cursor is
the dot itself: it stretches in the direction it travels, squashes flat when it presses, rings once, and narrows into
a caret bar when there is text to type. It is the same object from the logo to the last click.

## Core motion
- Position is the dot's centre in parent px; velocity `vx, vy` comes from `velocity()` in `polish.tsx`.
- **lifeline**: stretch = min(0.9, speed / 40): scale x `1 + stretch`, y `1 - stretch * 0.45`, rotated to the travel
  angle. Speed is px per frame, so fast flights stretch and holds are round.
- Press pose: scale 1.35 x 0.7, no rotation.
- Ring (0..1): a 2 px ink circle growing from 1.2 to 3.0 x size in diameter, opacity 0.55 to 0.
- Caret pose: width 0.2 x size, height 1.5 x size, fully rounded.
- A 2.5 px paper-coloured spread ring (no blur) keeps the dot readable on ink-coloured UI.

## Parameters
| param | value | feel when you change it |
|---|---|---|
| `size` | 26 px | larger hides what it points at |
| stretch | speed / 40, max 0.9 | a lower divisor stretches holds too; a higher one looks rigid |
| squash | 1.35 x 0.7 | deeper reads as a cartoon |
| ring | 1.2 to 3.0 x size, 0.55 opacity fade | thicker or slower becomes a glow pulse |
| caret | 0.2 x 1.5 size | thinner disappears at 1080p |
| `ink` / `paper` | #0a0a0a / #ffffff | use the brand's neutrals only |

## Sound
None of its own; a press may carry a click from the brand's allowed set, pinned by peak (S4, S5).

## Traps
- Feeding a velocity that is not frame-based (seconds or eased progress) made the dot stretch while standing still.
- The ring is drawn by the caller's `ring` progress; driving it past 1 leaves it hidden, not finished.

## Never
- Swap it for an arrow mid-film or let it fade out between shots (M8).
- Add a glow or a blurred halo to make it "pop" (L5).
