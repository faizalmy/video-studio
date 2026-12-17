# Style: kinetic explainer (motion language of the InsiderForce Shorts)

Motion only: how things enter, hold, move and leave. Copy, palette, type, logos and calls to action come from the
user's brief and brand file, never from the reference. Measured 18 Nov 2026 at 30 fps (frame diffs, ink
bounding-box tracking, frame-by-frame sheets) on two Shorts from youtube.com/@InsiderForce/shorts (channel median
about 34.5k): [3iUo7bnsN30](https://youtube.com/shorts/3iUo7bnsN30) 482k, 14x, and
[g3Mh8Hws-jo](https://youtube.com/shorts/g3Mh8Hws-jo) 2.3M, 67x. Pixel values are on a 1080 x 1920 frame.

## The rhythm
- One flat surface the whole video. There is no camera move at all: no push, no zoom, no shake. Everything that
  moves is an element on that surface.
- A layout holds 2-6 s while it builds one element per spoken phrase. Text, once settled, never moves again
  (measured: the caption top stays on the same pixel for 6 s).
- Between layouts, one of four exits (below). About 15 layout changes per 60 s.

## Moves

### 1. Word build (every caption)
- Each word mounts on its spoken frame, starting at about 35% ink and about 0.3 em below its baseline, then rises
  into place and darkens to full ink over 6-9 frames, ease-out. No blur, no scale.
- The line does not reflow: later words take their final places. A new line starts below, and lines stack.
- Two weights alternate per line (a light connector line, then a heavy key line). Size and weight vary per line; the
  motion stays the same.
- Code: card `voice-word-build` (templates/list-short `Kit.tsx` `Lines`). To match exactly, drop its width-open and
  scale, set rise 0.3 em, and settle colour in 8 frames.

### 2. Card rise (screenshots, screen recordings)
- A card enters about 120 px below its rest position and rises into place over about 15 frames, ease-out (measured
  683 → 560 px). It is fully opaque from its first frame.
- Once settled, the card holds. What moves is inside it: the page scrolls, or a recording plays.
- Shadow: soft, directional, cast downward (offset about 12 px, blur about 40 px, low opacity). Never a halo.

### 3. Drift hold
- On busy layouts (the hook's tilted cards), elements keep moving after their entrance: a constant slow drift
  upward at about 18 px/s, linear, until the exit.
- Entrance before the drift: from off the top edge, ease-out over about 20 frames.

### 4. Edge pills (section chrome)
- Two pills at once, at the start of a section, after a cut to an empty frame. The top one slides in from off the
  right edge and docks right; the bottom one slides in from off the left edge and docks left. About 8 frames,
  ease-out.
- Each then drifts slowly away from its entry side for the whole section (a few px/s, opposite directions, so the
  pair reads as parallax). Both keep bleeding off their edge; their text stays fully inside the frame.

### 5. Icon pop (logos, list rows)
- An icon mounts at about 0.4x, overshoots to about 1.15-1.2x by frame 3, and settles to 1.0x by frame 10-12
  (a spring: damping about 12, stiffness about 180). Its shadow scales with it.
- One icon per spoken item, about 0.5-0.7 s apart. A row label next to it builds as in move 1.
- Optional: a faint dot matrix fades in where the icons will land a few frames before the first pop, then stays
  under them.

## Exits (pick one per layout change)
| Exit | What happens | Frames |
|---|---|---|
| A. Ease-out lift then cut | The whole layout accelerates upward (ease-in, about 40-60 px) over its last 6-8 frames, then a hard cut to the next layout, whose first card rises (move 2). | 6-8 |
| B. Blur to vignette | The whole frame blurs heavily and darkens at the edges into a soft grey vignette over 4 frames, holds blank for 2, then the vignette fades back to the flat surface over 3 while the next first word builds. | about 10 |
| C. Cut to empty | A hard cut to the bare surface. The next layout's first word builds alone, and the rest arrives on the voice. | 0 |
| D. Grey flash | A hard cut to a darker radial vignette that fades to the flat surface over 4 frames, then the first word. Used before a section break (the close). | about 5 |
Measured order in 3iUo7bnsN30: A at the hook exit; B and C at most mid-video changes; D once, before the close.

## Rules of the style
- Everything an element does is entrance, hold (static or drift) and exit. No looping bob, no hover-like pulses.
- An entrance never fades opacity in: words start at about 35% ink, and cards and pills are opaque from frame 1
  (ledger H3).
- One entrance moving at a time per region: a card settles before the words under it start.
- Keep the camera still. The energy comes from the cut rate and the word build, not from movement.

## Reuse
`templates/list-short` already has the voice clock and move 1. Moves 2-5 and exits A-D are not in a kit yet:
build them in the project, then add the approved ones as cards (`cards/README.md`).
