---
name: window-cut-ladder
one-liner: four floating windows of different takes cut in one per beat, each pushing slightly, the last one washing out
use-when: the return of a promo bed after a break, to show breadth in four beats before the mark
formats: [promo]
engine: remotion
beat-synced: yes
duration: 4 beats (about 1.9 s at 124 BPM), one beat per window
energy: high
verdict: approved
verdict-note: the bed's return got four quick views without crowding the mark after it
learned: 2026-10
code: templates/promo-dense-ui/src/Promo.tsx
rules: [B1, B2, M2, S1, S5, H7]
related: [whip-macro-crop, send-wash, mark-build, shotcraft:beat-cut-moves, shotcraft:rhythm-interrupt-moves]
---
## Intent

After the quiet install line, the music comes back and the cut answers it: four different takes, each as the same
floating window at 80% of the frame, change on every beat. The constant window keeps the frame steady while the
content flips, so the speed reads as rhythm, not chaos, and the last one washes out into the mark.

## Core motion

- Four `TakeShot`s on beats 88, 89, 90, 91, each one beat long (14.5 frames at 30 fps).
- **lifeline**: every window is held at `win = [0.8, 0.8]`: same size and place each beat, so only the content cuts.
- The window has radius `16 / scale` and a `1 / scale` px outline at 0.12 white, so it renders as 16 px and 1 px at any
  scale.
- Inside, each take pushes from 1.04 to 1.06 over its beat (linear), so even one beat moves.
- The last window washes out over its final 10 frames (`exit`), handing over to the mark build on beat 92.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| windows | 4, one per beat | more than 4 blurs together; 2 is just two cuts |
| window scale | 0.8, held | changing the size per cut reads as jumping |
| push | 1.04 to 1.06 | larger pushes in 14 frames read as zooms |
| corner / outline | 16 px / 1 px at 0.12 white | |
| last wash out | 10 frames | |

## Sound

A snap on each cut at 0.38-0.4, pinned by peak (S5); four snaps in two seconds is the most the sound budget allows
in one spot (S1).

## Traps

- One beat is shorter than the 3 beats a screen needs to be read (M2); the ladder only works because nothing in it
  is meant to be read. Put it where the bed returns (B2), never under a line the voice explains.
- Crops picked by eye framed half a control; frame each take on what it shows (H7).

## Never

- Never write a raw cut frame; each rung is a beat number (B1).
- No whole-frame scale pump on each rung; the window stays still and only its content moves.
