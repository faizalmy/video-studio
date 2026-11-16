---
name: morph-window-dot
one-liner: every scene opens from a dot that grows into a rounded window, and closes back into it
use-when: reels and Shorts that need one continuous transition language between scenes
formats: [reel, short]
engine: remotion
beat-synced: yes
duration: open 1 beat, close 1 beat (about 0.48 s each at 124 BPM)
energy: medium
verdict: approved
verdict-note: held up as the reel's one transition language, scene after scene
learned: 2026-11
code: [kits/morph-window.tsx, templates/live-grid-reel/src/Flow.tsx]
rules: [M7, M9, B1, H3, L6]
related: [sharpen-words, slot-counter, card-swing-beat, shotcraft:line-carry-transition, shotcraft:circle-match-iris]
---
## Intent

One shape carries the whole reel: a small ink dot opens into a window onto the next scene, the window reshapes
(panel, circle, card) as the scene needs, and at the end it shrinks back into the dot that opens the next one. The
viewer follows one object instead of a series of cuts, so the reel reads as a single continuous thought.

## Core motion

- `Win` takes keyframes `ts` (frames) and one value per keyframe for width, height, radius and centre x and y (both
  default to the frame centre; set `cx` to open from an off-centre point); all eased with
  **lifeline** `bezier(0.83, 0, 0.17, 1)` (leaves fast, settles softly).
- Usual keys: `ts = [0, beat(1), L - beat(1), L]`, `w/h = [18, card, card, 18]`, `r = [9, 28, 28, 9]`.
- Under `dotBelow = 150` px (the smaller side) the content fades into a solid ink fill, linear from 150 px to `dotSize`
  (18 px by default; set it to your dot's keyframe size so the dot lands solid), so a tiny window reads as a mark.
- The content stays laid out at full frame size and is cropped by the window, never squeezed.
- Optional edge: a self-coloured 1 px ring plus a `0 2px 6px` shadow at 0.07, fading out as the window becomes a dot.
- Content leaves half a beat before a window closes, so the shrinking window never crops a word.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| ease | `0.83, 0, 0.17, 1` | a plain ease-out looks like a zoom; linear looks like a slideshow |
| dot (`dotSize`) | 18 px, radius 9 | bigger reads as a button; smaller vanishes on a phone; keep `dotSize` equal to it |
| `dotBelow` | 150 px | lower shows mush inside a tiny window; higher turns the window solid too early |
| open / close | 1 beat each | half a beat snaps, 2 beats drags the reel |
| shapes seen | card 960 x 1400 r 44, circle 860 r 430, full bleed r 0 | |
| shadow | `0 2px 6px` at 0.07, fades with the dot | a wide soft shadow reads as a sticker |

## Sound

Usually none on the morph itself; let the scene's own hit land on the beat the window opens. If one is used, pin it
by peak on the open beat (S5) and keep the count low (S1).

## Traps

- Content still on screen while the window closed got sliced by the shrinking edge; leave half a beat early (L6).
- Squeezing content into the window instead of cropping it made text wobble in width.
- Using a second, different transition in the same reel broke the one-language idea (M7).

## Never

- Never start the scene's text at opacity 0 inside the window; it sharpens in (H3).
- Never time a keyframe off the beat grid (M9, B1).
