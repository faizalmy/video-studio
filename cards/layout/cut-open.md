---
name: cut-open
one-liner: an object opens along a flat cut, and the cut surface is painted in one loud colour
use-when: a line explains how something is built, how thick a wall is, or what touches what
formats: [short, showcase, guide]
engine: remotion
beat-synced: optional
duration: 76 frames for the cut to travel through, hold 2 s or more, at 60 fps
energy: medium
verdict: approved
verdict-note: built once, in a silent 30 s test film; approved by the user on 17 Dec 2026, not yet in a published video
learned: 2026-12
code: kits/stage-3d-looks.tsx
rules: [H3, H4, L1]
related: [xray-scan, pull-apart]
---
## Intent

A cut shows what an X-ray cannot: thickness, gaps, what rests on what. The loud surface tells the eye "this was sliced",
so nobody takes the half object for the real shape. Seen at three makers (Jared Owen, Zack D. Films, Yesway's open rooms).

## Core motion

- `Cut` draws the solid with a clipping plane and paints the inside of its far walls flat. That flat paint is the cut surface.
- Start the plane just outside the object and bring it to the middle in 76 frames at an almost even speed, slower at the end.
- Lean the plane about 20 degrees at first and straighten it on the way. A flat front then opens from one side.
- **lifeline**: one colour for every solid cut surface, used nowhere else in the shot. A darker step of it for the big
  plain body. Glass keeps its own tint, so materials stay readable.
- The camera drifts about 10 degrees across the open face and never looks at it from the side.
- Glass parts show as flat coloured pieces. That is what makes the stack readable at phone size.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| plane | through the middle, facing the viewer | off centre, round things look like scraps |
| camera pitch | 8 to 17 deg | above 25 the open face gets too thin |
| cut colour | strong, flat, unlit | a lit cut surface looks like another wall |
| gap between touching parts | 0.1 or more | none, and both surfaces flicker through each other |

## Sound

One low, dry slide if any. No saw, no machine noise.

## Traps

- A plane level with a flat front flips the whole front to the cut colour in one frame, and an eased start hides the cut in
  the empty space before the object, then rushes it. A reviewer read that as a glitch. Hence the lean and the even speed.
- Keep the cut colour under about 0.9 in its strongest channel (`#f2a829`, not `#ffb12b`), or it glows like a lamp.
- Shapes must be closed. An open tube shows its inside wall as if it were cut.
- Turn the cut colour on only while something is cut (`open`), or it shines through during other effects.
- Give every material its plane from the first frame, parked far away. Adding one later rebuilds the shader.
- Set `clipShadows`, or the missing half still throws its shadow.

## Never

- Never cut a logo or real product screen (C4).
