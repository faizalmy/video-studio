---
name: whip-macro-crop
one-liner: a tight macro crop of a take whips out sideways, the next shot whips in and its crop travels from macro to the full page
use-when: the lift of a promo bed, to jump from a detail to the whole screen with energy
formats: [promo, reel]
engine: remotion
beat-synced: yes
duration: whip 8 frames out, 8 frames in at 30 fps; crop travel 50 frames
energy: high
verdict: approved
verdict-note: gave the lift a visible jump without a flash or a shake
learned: 2026-10
code: [kits/take.tsx, templates/promo-dense-ui/src/Promo.tsx]
rules: [B2, B1, M7, M6, S5, H7]
related: [send-wash, mosaic-break, window-cut-ladder, shotcraft:shot-transitions, shotcraft:crash-zoom-punch]
---
## Intent

A detail shot (one control, a macro crop) is thrown off frame to the left on the beat, and the incoming shot arrives
from the right already moving, then its crop pulls out from the same kind of detail to the whole page. The smear sells
speed, the crop travel answers "where was that", and the cut lands on the bed's lift.

## Core motion

- Whip out over the last `whip[1]` frames: `wOut = t * t` (plain ease-in), translateX `-wOut * width * 0.57`.
  **lifeline**: the `t * t` curve; a stronger ease-in reads as a hard cut.
- Whip in over the first `whip[0]` frames: `wIn = 1 - snappy(t)`, translateX `+wIn * width * 0.57`.
- Smear is a horizontal-only SVG blur, `stdDeviation = (wIn + wOut) * 90` px on x and 0 on y, so it streaks along the
  travel and never up and down.
- The outgoing macro pulls back while it plays: `push` 1.06 to 1.0, playback rate 1.26.
- The incoming crop travels from a 1500 x 844 take-px macro to the 3840 x 2160 page over frames 30-80, eased `smooth`
  (`0.65, 0, 0.35, 1`), with a push of 1 to 1.02 over the shot.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| `whip` out / in | 8 / 8 frames | 4 reads as a cut with a smudge; 14 drags and shows the blur as a filter |
| travel | `0.57 * frame width` | less and the frame never leaves; more is wasted (already fully smeared) |
| smear | 90 px at full speed | lower shows ghost edges, higher turns to grey mush |
| out curve | `t * t` | `t^3` or stronger reads as a cut |
| in curve | `snappy` (`0.16, 1, 0.3, 1`) | a symmetric curve looks like a pan, not a throw |
| crop travel | frames 30-80, `smooth` | starting at 0 fights the whip; ending late leaves no hold on the page |
| macro push | 1.06 to 1.0 | |

## Sound

One swish on the cut beat at 0.5, pinned by peak (S5). The bed stops for a breath (3-frame fade) just before the whip
and returns on the lift, so the swish plays alone.

## Traps

- A vertical or radial blur on a horizontal whip looked like a lens fault; the blur must follow the travel.
- Whipping on a beat that is not a bed event read as random; give it the lift (B2).
- Using the whip as the film's every transition flattened it (M7).

## Never

- No whip pans in UI showcases (motion.md camera table); reels and promos only.
- No spring or overshoot on the landing crop (M6).
