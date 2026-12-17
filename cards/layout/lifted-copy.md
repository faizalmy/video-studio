---
name: lifted-copy
one-liner: a large copy rises out of one small part, tied to it by a cone of light, and gets measured and named
use-when: the thing to explain is too small to read where it is, and where it is matters
formats: [short, showcase, guide]
engine: remotion
beat-synced: optional
duration: 48 frames up, 30 for the measuring line, at 60 fps
energy: medium
verdict: approved
verdict-note: built once, in a silent 30 s test film; approved by the user on 17 Dec 2026, not yet in a published video
learned: 2026-12
code: kits/stage-3d-looks.tsx
rules: [H4, L5, L6]
related: [clear-the-crowd, pull-apart, scale-dive]
---
## Intent

Both sizes stay in the picture: the real one in its place, the big one for reading. The cone says they are the same thing.
Seen at Branch Education (0.8 s); Kurzgesagt does it flat, with a framed circle that grows out of the spot in 0.5 s.

## Core motion

- The camera makes room first: it starts pulling back about 28 frames before the copy moves.
- The copy starts exactly on the small one, same size and turn, and grows, rises and turns on one `arrive` curve, 48 frames.
- **lifeline**: `CopyCone` runs from the small part's edges to the copy's edges on every frame. Without it the copy is just
  another object.
- Light travels up the strands slowly (one pass in 70 frames), so the link stays alive while nothing else moves.
- `MeasureLine` then runs along a real edge of the copy, with its number standing still from the first frame: a size that counts up
  claims 1, 2 and 3 on the way. Then the copy can come apart
  (`pull-apart`).
- The copy keeps turning about 0.1 degree a frame. It never parks.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| enlargement | about 5 times | under 3 there is no need for a copy |
| height | the cone about half as tall as the copy | longer makes a lamp, shorter hides the small one |
| cone strength | 0.4 of full light, half of that once named | stronger and it becomes the subject |

## Sound

One soft lift, pinned where the copy passes half height. None is fine.

## Traps

- Growing faster than the camera retreats pushes the copy through the caption.
- A measuring line drawn level under a turned block measures nothing. Use two real corners, projected every frame.

## Never

- The number is the size of the small one, not of the copy. Say "about" when it varies (H4).
