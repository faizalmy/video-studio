---
name: line-into-file
one-liner: one value of a real code line is selected and retyped big on the stage, then the line shrinks into its exact row in the file
use-when: a promo beat that says "this is just your code" with a single, legible edit
formats: [promo, reel]
engine: remotion
beat-synced: yes
duration: 100 frames at 30 fps (about seven beats at 124 BPM)
energy: medium
verdict: approved
verdict-note: one big edit landing in its file shows ownership of the code in one move
learned: 2026-10
code: templates/promo-dense-ui/src/shots/Type.tsx
rules: [M1, M2, B1, S1, S2, H7]
related: [window-cut-ladder, chips-to-streaks, send-wash, typed-span, shotcraft:row-embed, shotcraft:lead-word-zoom-assemble]
---
## Intent
A whole editor full of code is unreadable in a promo. So the shot starts with one line, huge and centred, where a
single value gets selected and retyped. Then that line shrinks and travels into its real row and column in the file,
and the editor comes up around it: the viewer saw the edit first, then where it lives.

## Core motion
- Frames 18-26: the old value is selected (a pale tint behind it).
- From 26: the new value types at 0.5 characters per frame; the caret blinks every 8 frames until 50.
- **lifeline**: the shrink, `ramp(f, 50, 26, smooth)`. Font scale goes 72 px to the editor's 21 px and the line moves
  from the centre to row 13, column 28 (mono advance 0.6 em), computed from the editor's own padding and gutter.
- From 58 the editor comes in over 16 frames, scaling 1.04 to 1; from 76 a slow 3% push over 24 frames.
- From 74 a 6-frame crossfade hands over from the moving line to the editor's own row, so width rounding never shows.

## Parameters
| param | value | feel when you change it |
|---|---|---|
| select | 18-26 f | shorter: the old value is never read |
| retype | 0.5 chars / frame from 26 | faster: the new value blurs past |
| `BIG` | 72 px mono | smaller loses the "one line" read |
| shrink | 50 to 76 f, smooth ease | faster reads as a cut; slower stalls the beat |
| editor in | 58 f over 16, scale 1.04 to 1 | earlier competes with the edit |
| handover | 74 f, 6 f crossfade | longer shows two lines at once |
| `ROW` / `COL` | 13 / 28 | must match the edited line in your real file |

## Sound
A grab on the select (+18), a short keyboard tick bed on the retype (+26, 18 frames), a swish under the shrink (+62).
The music drops out just before the shrink and comes back as the line lands.

## Traps
- The editor itself starts at opacity 0 at frame 58; that is fine only because the big line is on screen the whole
  time. Never let the edited line wait on that fade (H3).
- Use a real file of yours (H7); keep the edited line at index 13 or move `ROW` and `COL` with it.

## Never
- A fake syntax-coloured "code window" prop with a toy API; the file is real or the shot goes.
- Typewriter clack sounds (S2).
