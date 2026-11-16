---
name: fanned-deck
one-liner: every item of a list Short sits as a fanned stack of live cards on frame 0, the top one already working, under the whole hook line
use-when: the hook of a list Short (N items in one video) that must show the whole promise in the first frame
formats: [short]
engine: remotion
beat-synced: no
duration: the hook beat (about 8-9 s); the deck has landed before frame 0
energy: medium
verdict: approved
verdict-note: the first frame shows every item and the hook at once, with something already moving
learned: 2026-11
code: templates/list-short/src/Scenes.tsx
rules: [P1, H3, M11, H5, S1]
related: [voice-word-build, card-swing-beat, shorts-caption-empty-spot, shotcraft:card-stack]
---
## Intent
A scroller decides in the first frame. The deck answers "what is this?" before a word is heard: every item of the
list fanned out as real UI cards, the top one already in use (a row is being dragged), the full hook line readable
above them, and the second line building below as the voice says it. Nothing waits for an entrance.

## Core motion
- **lifeline**: `deckAt = -40`. The cards' rise is scheduled 40 frames before the composition starts, so at frame 0
  the deck is already landed and the first frame shows every item.
- Each card (4 frames apart) rises from 1600 px below with ease bezier(0.22, 1, 0.36, 1) over 14 frames, its rotation
  growing with the rise, pivoting on its own centre.
- Fan: three cards, widths 560 / 600 / 760 px, offsets (-150, -60), (140, -20), (0, 50), rotations -7 / 6 / 0 deg;
  the straight, widest card on top.
- The top card's capture plays from frame 4: press on a row, drop at 44, scrubbed by pointer travel so the cursor
  never jumps.
- Hook text above: the whole first sentence on screen from frame 0, the word being spoken on an ink bar.
- Below the deck: the second sentence builds with the voice (a command line on an ink bar); the beat drops out 9
  frames before its end.

## Parameters
| param | value | feel when you change it |
|---|---|---|
| `deckAt` | -40 | 0 or later: frame 0 shows an empty canvas (P1) |
| stagger | 4 f per card | larger reads as cards being dealt on screen |
| rise | 14 f, bezier(0.22, 1, 0.36, 1) | only seen in pre-roll; keep it so a scrubbed preview looks right |
| fan | rot -7 / 6 / 0 deg, dx -150 / 140 / 0 | wider fans push cards out of the 940 x 740 box |
| top card | press at 4, drop at 44 | a still top card makes frame 0 a poster, not a demo |
| layout box | cards inside 940 x 740; text inside y 220-1440 | outside it, platform overlays cover it |

## Sound
A swish on frame 1, the top card's pointer sounds read off its press flags, a snap on the command bar's word, a
swish under the drop-out. About 8 hits per 30 s across the Short (S1).

## Traps
- Hook variants that animated the deck in after frame 0 lost the scroll stop.
- The hook line is a claim about the footage only (W4); never a made-up statement about what products usually do.

## Never
- Title or caption the cards by their demo content (H5); name the UI type.
- Swing or re-fan the deck at every cut (C1).
