---
name: logo-dot-lead
one-liner: one element of the logo (its dot) is on screen in every frame and leads every move, from the first frame to the final lockup
use-when: a logo-led brand film whose mark has a small distinct part that can travel (a dot, a tittle, a corner)
formats: [brand-film]
engine: remotion
beat-synced: yes
duration: the whole film (about 62 s at 116 BPM, one story beat = two music beats)
energy: medium
verdict: approved
verdict-note: one continuous lead tied every section of the film together
learned: 2026-11
code: [templates/brand-film-dot-lead/src/lib.tsx, templates/brand-film-dot-lead/src/scenes/line.tsx]
rules: [M8, M9, M3, B3, C4, H4]
related: [logo-to-site-zoom, rising-page-wipe, kick-bump-hold, wordmark-on-beat, dot-cursor, shotcraft:brand-ink-open]
---
## Intent

The film's protagonist is a piece of the logo. The dot flies in on a thin line, becomes the caret that types the
brand's own line, opens into the mark's frame, runs along the mark as it is drawn, tours the site as the cursor,
drives the product views, and lands home in the lockup. Because it never leaves the screen, every section is visibly
the same story, and the final lockup reads as the dot coming home.

## Core motion

- Frame 0: the dot is already in flight on a quadratic curve from (-60, 880) through (500, 1040) to the centre; its
  clock starts one kick before frame 0, eased `bezier(0.3, 0, 0.25, 1)`, landing on story beat 1.
- `Flight`: a 22-segment tail of 1.6 px round-capped lines fading to 0, and an ellipse that stretches with speed:
  `rx = r + min(v * 0.45, 2.4r)`, `ry = r * max(0.72, 1 - 0.012v)`, rotated to its heading.
- **lifeline**: flights go straight from kick to kick and turn only on a kick (each half story beat eased `calm`,
  `0.22, 0.75, 0.2, 1`); `trace` keeps an exact path only where the dot draws or follows geometry.
- As the caret it grows from 22 to 32 px; each word of the line lands at 2x size on its kick (one per half beat),
  drops to 1.7x, then to line size on the next kick; the domain types under it.
- At every join the dot hands over at the same screen position; wipes rise under it, never over it.
- The final scene draws the bar and the frame out of the dot and lands the lockup around it.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| dot radius in flight | 11 px | |
| tail | 22 segments (14 on the site tour) | longer reads as a comet |
| stretch | `0.45 * speed`, capped at `2.4r` | uncapped turns it into a line at speed |
| caret size | 22 to 32 px | |
| word landing | 2x, then 1.7x over 6 frames, then 1x over 9 frames after a kick | |
| clock | `SLOW = 2`: one story beat = two music beats | full tempo felt too fast for a 60 s film (M3) |

## Sound

Only impacts and slams on the spine: impacts on story beats 8, 32, 36, 49; slams on 20, 28, 56, pinned by peak. No
click per dot move (S4).

## Traps

- A dot that vanished at a join and re-entered broke the thread (M8); render both frames of every join.
- Curved free-timed flights drifted off the music; straight between kicks, turn on the kick (M9).
- A muted intro and a full-frame field on frame 0 were rejected; music and the dot from frame 0 (B3).

## Never

- Never extrude, spin or wireframe the mark; it stays flat (C4).
- Never write or shorten the line the dot types; it is the brand's own, verbatim (H4).
