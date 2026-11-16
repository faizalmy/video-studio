# Format: Logo-led brand films

A film about one brand's identity: the mark, the site, the product, the name. One canvas and one ink from the
brand's own neutrals; one element of the mark (a dot, a corner, a stroke end) leads every move from the first
frame to the last; every line and number on screen is measured off the real logo or the real page.

| Spec | Value |
|---|---|
| Size, fps | 1920x1080 at 60 fps, rendered at 2x (3840x2160) |
| Length | about 60 s (M3: 39 s was too fast, 93 s too slow) |
| Clock | the story runs at half the music: one story beat = two music beats |
| Engine | Remotion; site and product captured with a real mouse, one screenshot per step plus measured boxes |

## Clock (B1, M9)

- Fit the bed's grid once; set BPM and the bed's start offset so the track ends on its own under the last slam.
- Every story event snaps to a kick; every ramp snaps to the sixteenth-note grid. Animate only through that ramp.
- Lead-element flights go straight between kicks and turn only on kicks; flights that follow geometry keep
  their exact path.
- Typing: a fast burst on each kick, then steady slow letters that never stop before the next kick (M9).

## Outline (fill in, 60 story beats)

| Slot | Story beats | Job | Fill in | Lands on |
|---|---|---|---|---|
| 1 Line | 0-8 | The lead element flies in on a thin line, already on screen at frame 0 with the music playing, becomes a caret, types the brand's line and domain, holds | brand line (verbatim, H4) | impact on 8 |
| 2 Opening | 8-11 | The element opens to a disc, empties to a line, squares up into the mark's outer shape | mark geometry | |
| 3 Construct | 11-20 | The mark drawn from its own paths: rulers, circles, measured dimensions, zoom in, pan, out to the clean mark. Give it full time | measured guides | slam on 20 |
| 4 Site | 20-32 | The mark holds, zooms out until it is the site's nav logo; a short flat hold, then a fast tour (tilted planes, macro patches); a theme flip on a slam | site captures | flip on a slam |
| 5 Name | 32-36 | The wordmark, one letter per beat, its construction beside each letter | wordmark | impact on 32 |
| 6 Product | 36-49 | 3-4 real product views unlike each other, real drags, measured dimensions outside the UI, 3-4 beats each; the last wipes to ink and the element flies home | views, drags | impact on 36 |
| 7 Looks | 49-52 | Kick stops. The mark drawn 3 other ways, one per beat; the lead element never moves | 3 looks | impact on 49 |
| 8 Final | 52-60 | The element draws the mark, the logo lands, the name settles on the slam, then the brand line and domain | end card | slam on 56 |

- Trim slot 7 before slots 3 or 6: give time to what the brand is proud of.
- Each slot hands the lead element to the next at the same screen position; a jump is a hard cut. After any
  reorder, still both frames of every join.
- Between sections in this slow film, the next section's page rises over the last (M10), not a hard cut.

## Rules that bind it

- Pace: M2, M3, M7, M8 (the lead element never vanishes or re-enters), M9, M10, M11.
- Beat: B1, B3 (music from frame 0; no muted intro, no full-frame field on frame 0), B4, B5 (kick bump in
  holds only, never in holds marked still).
- Camera and look: C4 (logo stays flat: no extruded spin, no wireframe logo, no logo over product UI), L1
  (only the brand's own tokens: chart and warning hues are not brand colours), L3.
- Sound: S1, S2, S3, S4 (the brand file says whether clicks are allowed; often only impacts and slams), S5.
- Truth and process: H4, H5, H6 (trial ideas in a duplicate composition), H7, H8 (still a named frame before
  changing it), K2 (no captions), W7, P5, L5, L6, R6.

## Camera

Mostly flat on the canvas. Pushes, zooms and pans are the camera; the only tilt is the site tour's planes. A
kick bump (frame scale +0.8%, decaying per kick) in holds that are not marked still (B5). Long still holds are
part of the language: calm is fine, dead is not (M11).

## Sound

The user's licensed bed, uncut (B4), playing from frame 0 (B3), ducked under the construction. About 8 hits on
the sync points: impacts on section opens, slams on the mark and the name (S1). No machine sounds, no glides
(S3). Click and typing sounds only if the brand file allows them (S4).

## Captions and type

No captions (K2). Type is the brand's own face from its site; a mono only for measurements. Labels sit in clear
space outside product UI, never over it.

## Rejected (do not bring back)

A wireframe logo; an extruded 3D spin; the logo over product UI; a giant brand word sliding behind the logo; a
solid-fill logo look; a white wipe between product views; a full-frame field on frame 0; a muted intro;
half-beat cuts of product crops ("too fast to see"); a re-cut or spliced bed; a sound on every small move.

## Templates and cards

- `templates/brand-film-dot-lead` (scenes as a list: drop or reorder a line, timing follows).
- Cards: `logo-dot-lead`, `logo-to-site-zoom`, `wordmark-on-beat`, `rising-page-wipe`, `kick-bump-hold`,
  `dot-cursor`.

## Pre-handover checklist

- [ ] The lead element is on screen in every frame; every join's two frames checked.
- [ ] Every event on a kick, every ramp on the sixteenth grid; music audible on frame 0.
- [ ] Every number and guide on screen measured off the real logo or DOM boxes (H7).
- [ ] Only the brand's tokens on screen outside product UI (L1); no logo over UI (C4).
- [ ] Brand line and domain verbatim from the brand file (H4); no demo data featured (H5).
- [ ] Hits within S1, allowed set per the brand file (S4), pinned by peak.
- [ ] Stills of every slot plus each sync frame via `scripts/stills.py`, compared against the template's frames.
- [ ] Clean-context review per `references/qa.md`; each finding checked in the frames (R5).
- [ ] Studio preview handed over; no render unless asked this turn (H1). Say the mp4 is stale if one exists.
