---
name: rising-page-wipe
one-liner: the next section's page rises from below over the last one and ends exactly on the cut
use-when: hand-overs between sections of a slow music-led brand film, instead of hard cuts
formats: [brand-film]
engine: remotion
beat-synced: yes
duration: one kick (half a story beat, about 0.52 s at 116 BPM, slow 2)
energy: low
verdict: approved
verdict-note: replaced hard cuts that felt abrupt in a slow film
learned: 2026-11
code: templates/brand-film-dot-lead/src/lib.tsx
rules: [M10, M7, M8, M9, B1]
related: [logo-dot-lead, logo-to-site-zoom, kick-bump-hold, shotcraft:bottom-push-stack-wipe, shotcraft:page-turn-transitions]
---
## Intent

In a slow film a hard cut is the loudest thing on screen. Here the next section's first colour rises as a plain sheet
from below the frame and covers the last section just as the cut happens, so the new scene starts on a surface the
viewer already watched arrive. The lead dot stays on top of it and carries straight on.

## Core motion

- A full-width div 240 px taller than the frame, `left/right -60`, its top moving from `H + 60` to `-60`.
- **lifeline**: it runs from `at - WIPE` to `at` and ends exactly on the cut, with `WIPE = round(T / 2)` story frames
  (one kick).
- Eased with `calm` (`0.22, 0.75, 0.2, 1`) through the film's `ramp`, which snaps start and end to the sixteenth grid;
  at one kick long it is one push landing on the kick.
- Colour = the next scene's first colour (`useNext().bg`); with no next scene there is no wipe.
- The lead dot's `Flight` is drawn after the wipe, so it rides over the rising page.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| `WIPE` | `round(T / 2)` story frames (one kick) | a full beat feels like a curtain; a quarter reads as a flash |
| ease | `calm` | linear looks like a slide; ease-in hits like a slam |
| overscan | 60 px each side, 240 px extra height | less shows the sheet's edges at the corners |
| end | exactly the cut frame | ending early holds a blank page; late leaves a seam |

## Sound

None of its own; the next scene's impact or slam lands on the cut (pinned by peak).

## Traps

- The same wipe at every join can flatten a film (M7, "one signature transition, not one repeated"); the template
  uses it at four joins (site, wordmark, product, looks) and opens other scenes from the dot instead. Count your joins.
- A wipe coloured with a guessed colour showed a seam on the cut; read the next scene's real first colour.
- The dot hidden under the sheet broke its continuity (M8).

## Never

- Not a white flash, not a hard cut (M10).
- Never off the kick: start and end snap to the grid (M9, B1).
