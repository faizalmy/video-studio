# Motion: pace, holds, easing, camera, determinism

Rules cite the ledger by bare ID (M2, C3). Rules from the video-shotcraft skill's aesthetic rules are cited
as "shotcraft R1". Where the two disagree, the ledger wins inside its scope; the note says so.
Beat grids and cut timing live in `beat-sync.md`; sound in `sound.md`.

## Pace

- **When unsure, slower.** Every pacing complaint on record asked for more time, never less (M3,
  shotcraft R3). Draft one notch slower than feels right.
- **One move per fragment.** About 2 s per narration fragment or story beat, one move each, and every move
  ends in a visible result within 1 s (M1). A move with no result reads as decoration.
- **Every phrase gets an action.** A static frame under narration reads as broken (M11). An action with no
  words for more than ~1 s means the line should describe the action (V8).
- **Real interaction speed.** Typing, filtering, clicking run at human speed so a viewer could follow along
  (shotcraft R3). Never speed up a cursor or voice to fit a line (V7); give it room.
- **Lengths that held:** a logo-led brand film near 60 s at half the music tempo (one story beat = two music
  beats); 39 s felt rushed and 93 s dragged (M3). Guides: calm, long holds, no beat-grid cuts (M4).
- **Opening arc.** The first hero move is one subject on one complete arc (enter, settle, act, land), at
  least ~3 s (shotcraft R3, Q5). One star, not a group dance.
- **Ending.** The end is the energy peak, then a composed hold on the mark (shotcraft Q8, idea only: lift the
  energy with the cut and the move, not with stage light or particles, see `taste.md`).

## Holds

- After every big move, a settled frame of at least 1 beat before the next change (M2).
- A block or screen the viewer must read gets at least 3 beats: 2 of action, 1 of hold (M2).
- The brand mark holds at least 1 s once it lands, at the open and the close (shotcraft R1). Spend holds on
  what the viewer must remember, not on ordinary cards.
- A burst of many similar elements ends with a ~0.5 s still before the next beat (shotcraft R2).
- Holds are still, not dead: a slow drift or a kick bump keeps life (B5, brand-film only, never in a hold
  marked STILL).

## One move per fragment

- One subject moves at a time. If two things move, one leads and the other follows within a few frames.
- One signature transition per film, used with intent; vary the rest (M7, shotcraft P4: a technique is the
  star at most once).
- A continuous lead element (a dot, a mark) never vanishes and re-enters; it flies from shot to shot (M8).
- Every shot adds new information. A shot repeating an earlier idea is cut (shotcraft P4, W1).
- Elements that fly in land in a real slot in the layout, not floating above it (shotcraft Q9).

## Easing

Non-linear always: constant-speed motion reads as a cheap slideshow (shotcraft R2). No spring overshoot on
product UI (M6). Presets (`EASE` in `kits/polish.tsx`, the set used across approved promos), named so a
card can say which one it uses:

| Name | Curve | Use |
|---|---|---|
| `snappy` | `0.16, 1, 0.3, 1` | strong ease-out (about expo-out): entrances, a push that lands |
| `out` | `0.22, 1, 0.36, 1` | softer ease-out: secondary elements arriving, followers |
| `smooth` | `0.65, 0, 0.35, 1` | symmetric in-out: swaps, camera pans and tilts |
| `swift` | `0.4, 0, 0.2, 1` | asymmetric in-out (quick start, very soft landing): general moves |
| `exit` | `0.7, 0, 0.84, 0` | strong ease-in: leaving, flung out of frame |
| `anticip` | `0.5, -0.32, 0.25, 1` | pulls back ~5% first: the wind-up before a big move (not on product UI) |
| `overshoot` | `0.34, 1.45, 0.64, 1` | passes ~8% then settles: pops in brand moments only, never product UI (M6) |
| `linear` | none | only continuous loops (a marquee, a ticker) and time itself |

- Durations: UI layers 0.7-1.8 s each in a slow showcase; camera moves span the shot.
- Group entrances accelerate: each next element arrives sooner than the last (a dealt-cards rhythm), then
  the full layout holds (shotcraft R2). Never an even stagger on every item.
- Typing: a fast burst on each kick, then steady slow letters that never stop before the next kick (M9).
- `interpolate` always with `extrapolateLeft: 'clamp', extrapolateRight: 'clamp'`.

## Camera, per format

| Format | Camera |
|---|---|
| Short (screen how-to) | Flat screen, light push-ins, one framing per spoken step (C1). Zoom 2-3x on the part being talked about so its text reads on a phone; move every 2-4 s (C5). No 3D swing at every cut. |
| Loop or beat reel | 3D card swings allowed, on the beat, as one panel (C2). |
| Release promo | Flat or gently tilted; cuts and pushes on the bed's events (B2). No overshoot (M6). |
| Logo-led brand film | Marks stay flat: no extruded spin, no wireframe, no mark over UI (C4). Rising-page wipe between sections, not hard cuts (M10). |
| UI showcase | Slow tilted camera, shallow depth of field. Wide shot shows shells only; parts build in zoomed shots, one region each, ~4-4.6 s, camera gliding with the build (C3). Ease in-out everywhere, no snaps, no whip pans (this binds showcases only; reels may whip). |
| Guide | Calm. Long holds, pushes only to make text readable (M4). |

Across formats:
- No handheld shake on bright product films (shotcraft Q3). Check stills for unintended jitter.
- Information-dense shots (lists, tables) face the camera square; tilt only story shots, and check text still
  reads at that angle. Never one tilt applied to the whole film (shotcraft Q6).
- Close-ups on an object may orbit it with real volume and a contrasting stage (shotcraft Q7).
- Full-frame beat impacts (frame scale pump, shake, flash) are rare: at most about 3 per film, on the
  strongest hits, at least 16 beats apart; every other beat moves only the subject layer (shotcraft R4). The
  ledger's kick bump (B5, +0.8% decaying) is a gentler pulse and allowed in brand-film holds; it is not one
  of those impacts.
- Text in a 3D shot lives in the same 3D space and camera, not pasted on the screen glass (shotcraft C3).
- Sharp text in 3D: rasterize UI at 2-4x the display size and scale down; grow with layout zoom, not
  `transform: scale`. Blurry text is a texture-resolution problem first, never a depth-of-field fix
  (shotcraft Q2).

## Determinism

A frame rendered twice must be identical (proved in `qa.md`).
- No `Date.now()`, `new Date()`, `Math.random()`, `performance.now()` or timers. Use `random(seed)` from
  `remotion` or a seeded noise function.
- Every animation is a pure function of `useCurrentFrame()`. No CSS transitions or keyframe animations
  running on wall time; no `requestAnimationFrame`.
- Libraries that animate on wall time (motion/react and kin) are turned off or driven from the frame.
- Fonts, images and captures load before the frame renders (`delayRender` until ready; a timeout fails the
  render, it never swaps content).
- Network calls happen at build time, never per frame.
