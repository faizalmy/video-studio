---
name: screen-wall-collapse
one-liner: a line builds word by word in brackets, a wall of the product's screens drifts out of a wash, then the wall collapses into the mark's outline
use-when: the opener of a release promo, to go from the promise to the brand in one move
formats: [promo]
engine: remotion
beat-synced: yes
duration: 138 frames (4.6 s at 30 fps, beats 0-7.5 at 124 BPM)
energy: high
verdict: approved
verdict-note: carried the promise into the mark as one continuous move
learned: 2026-10
code: [kits/fx.tsx, templates/promo-dense-ui/src/lib/fx.tsx]
rules: [B1, B6, H3, H4, H5, M2, R6, L5]
related: [mark-build, send-wash, mosaic-break, shotcraft:fracture, shotcraft:page-waterfall-wall, shotcraft:logo-shrink-wordmark-lockup]
---
## Intent

The opener says the line, shows how much product there is, and lands on the brand without a cut. Each word of the
verbatim line replaces the last inside a pair of dim brackets while glyphs pop around it; then short real strings
scatter, a wall of real screens drifts in out of a colour wash, and the whole wall collapses into the exact outline
the mark build starts from on the next shot.

## Core motion

- Words: each entry `[frame, line so far]` replaces the last on a beat (15, 29, 44, 58), popping from scale 1.06 to 1
  over 6 frames (`snappy`); brackets `< >` fade in over 6 frames with the first word.
- Glyph field: 34 glyphs born between frames 0 and 84 around the centre, each living 8-20 frames.
- Line out at frame 80 over 8 frames; fragments scatter from 73, one per 1.4 frames, gone as the wall arrives.
- Wall from 87: each still arrives 2.2 frames after the last, over 10 frames `snappy`, scale 0.92 to 1, starting 6%
  further from centre; it drifts up to +-15 px x and +-9 px y over 40 frames; its wash clears over 12 frames.
- **lifeline**: the collapse at frame 110 over 20 frames (`smooth`), every still's centre, size and radius mixing to
  the mark slot (radius 10 to the slot's). The slot must be the exact outline the next shot shows at its frame 38.
- Mark slot fades in at 122 over 6 frames; stills fade out over 10; the cut is on beat 7.5 (frame 138).

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| word cadence | one per beat (frames 15, 29, 44, 58) | faster cannot be read (M2) |
| glyphs | 34, life 8-20 frames, 30% tinted | more turns it into confetti |
| wall stagger | 2.2 frames per still | even stagger on many items reads mechanical |
| wall in | 10 frames, scale 0.92 to 1 | |
| collapse | frame 110, 20 frames, `smooth` | shorter reads as a glitch; a spring here bounced the mark |
| slot (kit default) | centre `W/2, 0.458H`, size `0.179H`, radius `0.06H` | must match the next shot's outline to the pixel |
| scatter and drift | `hash(i, salt)` | |

## Sound

Light clicks on the four words (0.25-0.3), a short tick bed under the fragments, a grab as the wall arrives (87), a
swish at 92, a sub drop on the collapse (114), a snap as the outline lands (124). All pinned by peak (S5).

## Traps

- The collapse target off by a few pixels from the next shot's outline showed a jump on the cut; it is a match cut.
- The collapse counts as one of the 3 full-frame impacts allowed (B6), together with any mosaic.
- Inventing the opener line: it is copied word for word from the brand's site (H4).

## Never

- Fragments are real strings (an install command, a component name), never demo data (H5).
- No random calls: every scatter is a hash of its index (R6).
- No glow on the wall or the mark (L5).
