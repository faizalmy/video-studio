# Style: page stack fan (one opening shot)

Motion only, as in `kinetic-explainer.md`: copy, palette, page and logos come from the user's brief, never from the
reference. Measured 16 Dec 2026, every frame of the first 1.5 s (91 frames at 60 fps, 1080 x 1920) of
[this reel](https://www.instagram.com/reel/DfVpRJEmVAI/). Frames count from 1. Not yet used in a finished video.

The shots after it, and the speed curves behind all of them, are in `object-handoff.md`.

What it says: "this page has a history". A web page lies tilted as the top of a slab, the slab opens into its older
versions along one line, then shuts and the page stands up to face the viewer.

## Timeline

| Frames | What moves | Values |
|---|---|---|
| 1-13 | Closed slab, barely creeping | tilt 32 to 35 deg; the 32 sheets take up 82 to 120 units of depth (page = 1001 x 896 units) |
| 14-24 | Fan opens, fast then easing | depth 123, 311, 433, 508, 592 at frames 14, 16, 18, 20, 24; tilt reaches 40 deg; the frame follows the stack |
| 24-48 | Held open, still alive | depth creeps 592 to 688; tilt 40 to 42 deg; the widest gaps (70-78 units) travel slowly up to the top sheet |
| 49-57 | Shuts from below | the solid block at the bottom rises and swallows the sheets (31, 23, 14, 7, 1 left at 48, 50, 52, 54, 56); the gaps above it stay frozen |
| 57 | Impact | a flash on the front face: nothing to full in one frame, then spreading sideways for 7 frames, gone by 70 |
| 58-91 | Page stands up | tilt 24, 22, 14, 1, 0 deg at 60, 66, 73, 84, 91; one diagonal sheen crosses at 80-91 |

Speed contrast carries it: 10 frames open, 24 held, 8 shut, 34 to settle.

## What ties it together

- **One line** runs down the page and through every sheet. Dots sit where it crosses a sheet. Dot size, label size
  and label visibility all follow the gap to the sheet above, so the fan drives the type with no keyframes:
  dot radius `4.3 + 0.3 * gap` px (5 to 18.4), label size `9.9 + 0.32 * gap` px (15 to 26), label on at a gap of
  16 px, no dots below 9 px.
- **Caption words** land on spoken frames 1, 15, 45 and 57. The new word is bold and white and settles over 4
  frames (about 9 px of rise and blur); spoken words drop to regular weight and grey. Word 4 lands on the impact.
- **Fixed lens.** One focal length (1700 px for a 1920 px tall frame). No zoom and almost no turn left or right; only
  tilt, position and the framing change.

## Building it

Three.js inside Remotion: see `engines.md`. Sheets are planes with the same page texture, each showing less of it
(88% at the top, about 50% by the sixth, gone after the eleventh). Sheets closer than about 4 px merge into a solid
band, or they shimmer.

## Our rules still win

- The reference glows lime along the line and on the floor. Allowed in this style, on the live line only (exception in L5).
- Start each word at about 35% ink, not 0 (H3).
- The small labels are under L4's 3% for secondary text. Treat them as texture; nothing the viewer must read goes there.
- M6: no overshoot. The reference has none either; the impact is light, not bounce.
