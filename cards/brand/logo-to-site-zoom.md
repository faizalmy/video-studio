---
name: logo-to-site-zoom
one-liner: the big flat mark zooms out until it is the site's own nav logo, then the camera tours the page and dives back in
use-when: a brand film section that connects the mark to the real website without putting the logo over the UI
formats: [brand-film]
engine: remotion
beat-synced: yes
duration: 12 story beats (about 12.4 s at 116 BPM, slow 2); the zoom out itself 1.5 story beats
energy: medium
verdict: approved
verdict-note: put the mark into the real page as its own logo instead of over it
learned: 2026-11
code: templates/brand-film-dot-lead/src/scenes/site.tsx
rules: [C4, H7, M8, M9, L6, B1]
related: [logo-dot-lead, rising-page-wipe, wordmark-on-beat, kick-bump-hold, shotcraft:transition-travel, shotcraft:steep-tilt-glide]
---
## Intent

The mark that the film just constructed is the same mark that sits in the site's nav. The camera starts with the
mark filling the frame and pulls back until it is exactly the nav logo on the page, which fades in around it. The dot
leaves the logo to tour the page in tilted macro shots, clicks the theme toggle on a slam, and the camera dives back
into the nav's wordmark where the next section draws its letters.

## Core motion

- Zoom out over story beats 1.5 to 3: scale from `RING_SIZE / logo size` (620 / 30.75, about 20x) to the flat page
  scale 1.2, interpolated in log space.
- **lifeline**: scale first, frame last: the camera's anchor travels with `t^2` while scale runs on `t`, so the logo
  stays centred as it shrinks and the page's edge is out of frame before the page fades in.
- The page fades in between 35% and 60% of the zoom; the mark's two colours type under it in data mono.
- Tour: the dot leaves the logo (the logo shows its hole) and visits the headline, a word, the button and the toggle in
  macro framings tilted `rx 42` deg with `rz +-12-15` deg at scales 5 to 18, each drifting 6% in over its stay; a
  focus band keeps one strip sharp and blurs the rest up to 14 px.
- The toggle click lands on the scene's beat 8 slam and the page turns dark.
- Dive over beats 10 to 11.5: the frame travels first (`1 - (1 - t)^3`), scale follows, until the nav's first letter
  sits where the next scene draws it. The rising page wipe hands over on beat 12.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| zoom out | story beats 1.5-3, `calm` | |
| scale range | about 20x to 1.2, log space | linear scale zooms fast at the start and crawls at the end |
| anchor curve out / in | `t^2` / `1 - (1 - t)^3` | equal curves let the logo slide off-centre |
| page fade | 35%-60% of the zoom | earlier shows the page edge in frame |
| macro tilt | rx 42 deg, rz -15 to 12 deg | |
| focus blur | up to 14 px, a band at 40-60% | |
| perspective | 1400 px | |
| page raster | drawn at 4x and scaled down | at 1x the tilted page goes soft |

## Sound

A slam on the scene's first beat and on beat 8 (the toggle click), pinned by peak.

## Traps

- Guessed nav-logo coordinates made the mark jump when the page faded in; measure the logo's box on the real page
  (H7).
- A page laid out at its display size went soft when tilted; render it larger and scale down.
- The dot hidden while touring broke the lead (M8); the logo gives up its dot, the dot stays visible.

## Never

- Never lay the logo over the product UI (C4); here it is the page's own nav logo.
- Labels never cropped by the frame edge; they fade before an edge can cut them (L6).
