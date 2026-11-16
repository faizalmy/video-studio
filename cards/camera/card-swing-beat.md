---
name: card-swing-beat
one-liner: a tall card swings away on its vertical axis on the beat while the next one swings in
use-when: a vertical reel that steps through features, one card per feature
formats: [reel]
engine: remotion
beat-synced: yes
duration: 14 frames per swing (7 before the beat, 7 after) at 30 fps
energy: medium
verdict: approved
verdict-note: the swing on the beat carried the reel between features without a cut
learned: 2026-11
code: [kits/card-swing.tsx, templates/live-grid-reel/src/Reel.tsx]
rules: [C2, M9, M2, B1, B6, H3]
related: [morph-window-dot, sharpen-words, depth-cards-push, shotcraft:card-flip-reveal, shotcraft:carousel-3d]
---
## Intent

The change between two features is one physical gesture: the card, its label and its line turn away together on
the beat and the next panel turns in from the other side. Because the whole panel turns as one object, the viewer
reads "next" without a cut, and the beat gives the gesture its timing.

## Core motion

- The outgoing panel leaves over `half` frames before the beat, the incoming one arrives over `half` frames after,
  so the two overlap across the beat. **lifeline**: `half = 7` (a swing of 14 frames, about half a beat at 123 BPM).
- Enter: rotateY from `-7 - 78` to `-7` deg and translateX from 460 px to 0, eased `Easing.out(Easing.cubic)`.
- Exit: rotateY on to `-7 + 78` deg and translateX to -460 px, eased `Easing.in(Easing.cubic)`.
- While held the panel keeps turning: `drift = sin(frame / 36) * 2.2` deg on rotateY, plus a fixed rotateX 4 deg
  and rotateZ `1.4 + drift * 0.3` deg.
- Pivot is the card's centre line; the parent has `perspective: 1800` and `transformStyle: preserve-3d`.
- The card, its label and its line live in one transformed layer; the line starts only after the card lands
  (a `Sequence` from `2 * half`).

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| `half` | 7 frames | lower snaps and looks like a glitch; higher blurs the beat and two cards fight for the frame |
| `angle` | 78 deg | under ~60 the card never goes edge-on and the swap shows; 90 flips the face through invisible |
| `travel` | 460 px | less and the cards pile up mid-frame; more and the edge leaves the frame before it turns |
| resting turn | -7 deg rotateY, 4 deg rotateX, 1.4 deg rotateZ | flatter reads as a screenshot; more makes text hard to read |
| drift | `sin(f / 36) * 2.2` deg | a period much shorter than ~6 s wobbles |
| opacity | in over e 0-0.35, out over x 0.2-0.6 | fading later shows the card's thin edge |
| perspective | 1800 px | lower distorts the near edge, higher flattens the swing |
| card | 940 x 1020 px, top 340, radius 28 on 1080 x 1920 | |

## Sound

A soft swish pinned at `beat - half` (the swing's start) at 0.3, one per swing; real clicks from the take inside
each card at 0.5. Pin by peak (S5). Stay inside the sound budget (S1).

## Traps

- Swinging the card alone while its label and line stayed put read as three objects moving; turn them as one.
- Starting the feature line before the card landed put two sentences on screen at once.
- A swing between beats (free timed) lost the music; every swing straddles a beat (C2, M9).

## Never

- Never swing at every cut of a screen how-to Short (C1); this belongs to music-led reels.
- Never gate the line on opacity 0: words exist from the first frame and sharpen in (H3).
- No spring overshoot on the swing; it settles on an ease-out.
