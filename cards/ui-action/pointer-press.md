---
name: pointer-press
one-liner: a drawn arrow cursor glides between keyed points and dips on each click, growing one soft tonal ring from its tip
use-when: a guide, Short or showcase step where a click must be seen and land on its word
formats: [guide, short, showcase, promo, reel]
engine: remotion
beat-synced: optional
duration: glides between keys; press 8 frames; ring 16 frames
energy: low
verdict: approved
verdict-note: a quiet arrow and one tonal ring make the click legible without decoration
learned: 2026-10
code: kits/pointer.tsx
rules: [B7, M6, S5, H7]
related: [dot-cursor, inspect-overlay, follow-cam, shotcraft:cursor-flyover]
---
## Intent
A viewer needs to see where the action is and when it happens. The arrow is drawn (never cropped from a recording, so
it carries no page behind it), glides on a soft ease between points measured from the real UI, and presses visibly:
the arrow dips and a single grey ring grows from the tip and fades. It shows only while an interaction happens.

## Core motion
- `keys` are `[frame, x, y]` for the tip; position interpolates between them with bezier(0.45, 0, 0.2, 1).
- **lifeline**: the click frames. Each press scales the arrow to 0.88 over `c - 3` to `c + 5` from the tip, so the
  press bottoms out exactly on the click frame. Put the click on the narration word (B7).
- Each click grows a ring from radius 14 to 60 px over 16 frames, border 6 to 2 px, `rgba(40, 40, 40, 0.45)` fading
  to 0: tonal, no glow.
- The arrow fades in over 6 frames at `from` and out over 6 before `to` (shortened to (to - from) / 2.5 for short
  visits).
- Arrow: 54 x 78 px at scale 1, black fill, 1.8 white rim, round joins.

## Parameters
| param | value | feel when you change it |
|---|---|---|
| glide | bezier(0.45, 0, 0.2, 1) | linear looks robotic; springs overshoot UI (M6) |
| press | scale 0.88, -3..+5 f | a bigger dip reads as a bounce |
| ring | r 14 to 60 px, 16 f, 45% grey | coloured or longer rings read as a ripple effect |
| fade | 6 f in and out | no fade pops the arrow in |
| `scale` | 1 at 1080p; 2 at 4K | keep the arrow about 5-7% of frame height |
| `keys` | strictly increasing frames | equal frames throw in interpolate |

## Sound
One real mouse-button press per click, pinned so its peak sits on the click frame (S5). Nothing on the glide.

## Traps
- Aim points eyeballed on a still landed off the control; read them from the real DOM boxes (H7).
- A cursor parked on screen with nothing happening reads as a stuck recording; set `from` and `to` around the action.

## Never
- Swoosh or glide sounds under the move (S3).
- A screen-captured cursor crop; it drags the page behind it.
