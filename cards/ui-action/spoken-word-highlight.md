---
name: spoken-word-highlight
one-liner: a callout (bracket, bar, band or wash) and a blur focus land on the exact part of the UI as the narration names it
use-when: narrated explainers where each sentence points at one part of the interface
formats: [guide, short]
engine: remotion
beat-synced: no
duration: callout in 12 frames, out 10; focus blur in 15 frames
energy: low
verdict: approved
verdict-note: pointing at a part on its word keeps a calm explainer from looking dead
learned: 2026-10
code: [templates/layer-explainer/src/kit/Callouts.tsx, templates/layer-explainer/src/kit/Panel.tsx, templates/layer-explainer/src/scenes/Scenes.tsx]
rules: [B7, M11, H3, H5, L5, L6]
related: [layer-panel-in-place, pointer-press, shorts-caption-empty-spot, wander-drift]
---
## Intent
In a narrated explainer the screen must answer "where?" the moment the voice names something. Each callout is
anchored to a phrase of the voice, so a bracket pops round the total as "a total" is said, a band draws down the
column on "line up", and everything except the row in question goes soft and dim on "same plain text". A frame with
narration and no change reads as broken.

## Core motion
- **lifeline**: the anchor, `words(n).at("phrase")`. It throws when the phrase is not in the voice; the move is
  keyed to that frame, never to a raw number.
- Bracket: an 8 px dashed rounded box padded round the text's own ink box; `life(t, from, to)` fades it in over 12
  frames and out over 10 (settle ease) with a pop: scale a little under, a hair over (+6% sine), then 1.
- SideBar: a 14 px rounded bar centred on a column's divider, grown from the top with a clip (stable round caps).
- Band: a pale tint (about 12% alpha) with a dashed rail each side, drawn top to bottom by clip over 10 frames.
- Wash: a tint (about 14% alpha) over a column's cells, faded with `life`.
- Focus: everything but one rect blurs 0 to 10 px over 15 frames, desaturates, and a grey veil dims it
  (`0.009 * blur` alpha), so the named part is the only sharp thing on screen.

## Parameters
| param | value | feel when you change it |
|---|---|---|
| anchor | the word that names the part, within 0.5 s (B7) | later than ~15 frames reads as lag |
| `life` | in 12 f, out 10 f, settle ease | longer tails overlap the next callout |
| bracket pad | 18-22 px, 8 px dash | tighter clips the text it marks (L6) |
| bar | 14 px wide, clip grow | scaleY on a rounded bar flips its caps |
| focus blur | 0 to 10 px over 15 f, dim 0.009 x blur | blur without dim leaves the eye unsure |
| `palette.callout` | from the brand; pale tints only | a saturated fill becomes the accent splash (L5) |

## Sound
None by default. A guide is carried by the voice.

## Traps
- Brackets on a whole column rect sat off the text; measure the text's own ink box on the capture.
- Two anchors under about 20 frames apart broke a key list: move the earlier action up.
- Whisper writes numbers as digits; anchor on a neighbour word.

## Never
- Point at demo data as if it were the subject (H5); the callout names the UI part, not its placeholder value.
- Start a callout's target at opacity 0 waiting for its word (H3).
