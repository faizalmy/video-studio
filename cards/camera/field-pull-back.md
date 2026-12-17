---
name: field-pull-back
one-liner: the camera retreats from one mark until it is one of thousands, and a share of them changes state
use-when: a line says what share of people, files or things something is true for
formats: [short, brand-film]
engine: remotion
beat-synced: optional
duration: 58 frames to retreat, 50 to count, at 60 fps
energy: high
verdict: draft
verdict-note: the speed curve was fitted on a reference; this code has run on one other topic, in a short silent test
learned: 2026-12
code: kits/object-handoff.tsx
rules: [L5, H4, M6, X7]
related: [depth-cards-push, slot-counter, tilted-plane-push]
---
## Intent

A percentage is hard to feel. Starting on one mark the viewer already knows, then showing it among thousands, turns the
number into a place they were just standing in. There is no cut, so the one and the many are clearly the same thing.

## Core motion

- Start close on one mark that the last shot handed over, same place, same width, same colour.
- `pullBack(f, start, near, far)` moves the camera. **lifeline**: distance changes by ratio,
  `near * (far / near) ^ travel`, over 58 frames. Anything else looks like a jump and then a crawl.
- The point it looks at follows on the same curve, 10 frames later.
- The count and the changing marks share one curve (`arrive`, 50 frames), so number and picture agree on every frame.
- Afterwards the camera keeps turning 0.05 degrees a frame. It never parks.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| `near.dist` to `far.dist` | 60 to 1400 steps | under 10 times further it reads as a zoom, not a reveal |
| `pitch` | 16 to 26 deg | above about 40 the floor turns into a flat pattern |
| `yaw` | about -50 deg | at 0 the lanes point at the viewer and the marks overlap |
| `fieldMarks(lanes, rows)` | 420 x 44 | fewer and the edge of the field shows at the sides |
| row starts | aligned, far ends ragged | random on both ends reads as noise |
| `share` | the true share | the picture is a claim, it must match the number (H4) |

## Sound

One soft low hit where the camera is fastest, half way through the retreat, if the mix has room. None is fine.

## Traps

- The field drawn over the previous object for a few frames looks like a mistake. Clear the old object first.
- A number straight on top of the marks is unreadable. Put a soft dark pool behind it.
- Lit and dark marks need a clear brightness gap, or the share cannot be seen at phone size.

## Never

- Never print a count next to marks that do not add up to it.
- No glow on the marks, except in the object hand-off style (L5).
