---
name: wander-drift
one-liner: a camera that never quite stops, drifting a few pixels, a hair of scale and a fraction of a degree on periods that never line up
use-when: any held shot that must not look frozen: guides, showcases, panels that change in place
formats: [guide, showcase, short]
engine: remotion
beat-synced: no
duration: continuous; periods of 233-389 frames
energy: low
verdict: approved
verdict-note: kept long holds alive without a visible move
learned: 2026-10
code: kits/wander.ts
rules: [M11, M4, R6]
related: [tilted-plane-push, layer-panel-in-place, kick-bump-hold, shotcraft:depth-layer-moves]
---
## Intent

A static frame under narration reads as broken (M11), but a visible camera move pulls attention from what is said.
The wander is below notice: four sine waves on unrelated periods move the frame a few pixels and a fraction of a
percent, so the shot breathes without the viewer seeing a move, and it never loops visibly.

## Core motion

- `x = 9a * sin(2 pi t / 233 + 0.4)` px, `y = 7a * sin(2 pi t / 307 + 1.9)` px.
- `s = 1 + 0.007a * sin(2 pi t / 271 + 2.7)`, `r = 0.25a * sin(2 pi t / 389 + 0.9)` deg.
- **lifeline**: the periods (233, 271, 307, 389 frames) share no common factor, so the combined path does not repeat
  inside a video.
- Apply as `translate(x, y) scale(s) rotate(r)` on the camera layer; `t` in frames.
- Offset `t` per scene (`t + n * 90`) so two cuts in a row do not start on the same drift.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| `a` | 1 (9 px, 7 px, 0.7%, 0.25 deg at most) | 0 freezes the shot; the layered-panel guide template runs a larger set (34 px, 20 px, 1.4%, 0.5 deg rotateX) for a full-frame panel |
| periods | 233 / 307 / 271 / 389 frames | equal or harmonic periods trace a visible loop |
| phases | 0.4 / 1.9 / 2.7 / 0.9 | |
| per-scene offset | `n * 90` frames | 0 makes every cut start on the same drift |

## Sound

None.

## Traps

- Turning the amount up until the move is seen turns calm into seasick; it must stay under notice.
- Stacking wander on a camera that already pushes or follows makes both read as shake.

## Never

- No `Math.random()` or wall time in the drift; it is a pure function of the frame (R6).
- Not inside holds marked STILL in a brand film; the kick bump (or nothing) lives there.
