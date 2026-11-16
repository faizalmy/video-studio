---
name: wordmark-on-beat
one-liner: the wordmark is drawn one letter per beat, outline with nodes and handles beside the filled letter, measured as it lands
use-when: a logo-led brand film's construction section, after the mark and before the product
formats: [brand-film]
engine: remotion
beat-synced: yes
duration: one story beat per letter (two music beats; about 1.03 s at 116 BPM)
energy: medium
verdict: approved
verdict-note: drawing each letter on its own beat shows the type as built, not pasted
learned: 2026-11
code: templates/brand-film-dot-lead/src/scenes/wordmark.tsx
rules: [M8, M9, M10, B1, H7, C4]
related: [logo-dot-lead, mark-build, rising-page-wipe, kick-bump-hold, shotcraft:draw-svg-trace, shotcraft:letterspace-materialize]
---
## Intent
The wordmark is the brand's own drawing, so the film draws it: one letter per beat, the outline tracing with its
anchor points and bezier handles on the left, the finished letter filled on the right, its height and width measured
in between. The dot that leads the whole film rides the outline as it is drawn, so the lead element never leaves.
At the end of the film the same letters settle into the lockup one by one.

## Core motion
- Letter i owns story beat i (`b(i)`); local frame `lf = f - b(i)`.
- **lifeline**: `letterT(lf) = ramp(lf, 1, T - 2, calm)`, the outline's draw progress (dash on a `pathLength=1` path),
  so the draw fills the beat and finishes two frames before the next letter.
- The draft letter sits at `CX - 400`, the filled one at `CX + 400`, both at scale 17.5 px per mark unit.
- Handles are hairlines at 0.45 opacity; nodes are 0.34-unit paper squares on the path's own points.
- Height and width `Dim`s draw with `ramp(lf, 2, 15, calm)`; an `x` leader on `ramp(lf, 4, 18)`. Values are read
  from the letter box, never typed.
- The dot (`Flight trace`, radius 10, tail 16) follows `lettersAt`, a point on the outer contour at `letterT`.
- After the last letter the next section's page rises over it (`Wipe` at `b(LETTERS.length)`, one kick long); the
  dot inverts to light ink as the wipe passes.
- Final lockup: letters settle `T / 8` apart, each scaling 1.3 to 1 over `T / 4` from the baseline.

## Parameters
| param | value | feel when you change it |
|---|---|---|
| beats | one per letter (scene `beats` = letter count) | two letters per beat lost the drawing |
| `calm` ease | bezier(0.22, 0.75, 0.2, 1) | linear looks plotted, not drawn |
| `SLOW` | 2 (story beat = two music beats) | full tempo felt too fast (M3) |
| letter scale | 17.5 px / unit, letters 800 px apart | bigger crowds the dims off the frame |
| dims | ramp 2-15 f, offsets -56 / 46 px | dims arriving with the stroke clutter the start |
| lockup settle | T/8 stagger, 1.3 to 1 over T/4 | a longer stagger reads as a second animation |

## Sound
One impact on the scene's first beat (`hits: [['impact', 0, 0.6]]`), pinned by its peak. Nothing per letter.

## Traps
- Letter paths must be absolute M L H V C Z; relative paths break `outerOf` and the contour trace.
- KickBump runs here (kick scene); never inside a `still` range (B5).

## Never
- Extrude, spin or wireframe the letters, or lay them over product UI (C4).
- Let the dot vanish between letters or re-enter (M8).
