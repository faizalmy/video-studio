# live-grid-reel

## What it is

Two vertical music-led reels (1080x1920, 30 fps) where every scene length is counted in beats:

- **Flow** (morph flow, 75 beats, 1089 frames, 36.3 s at 124 BPM): one shape that keeps morphing. Each scene
  opens from a small dot at the centre and closes back into it. Words sharpen in one per sixteenth note,
  a prompt types and is sent, tool steps land one per beat, numbers roll in like a slot counter.
- **Reel** (card swing, 49 beats, 717 frames, 23.9 s at 123 BPM): each feature is a tall card at a slight 3D
  tilt that drifts; the change between features is the card swinging away on its vertical axis on the beat
  while the next swings in. Closes on the reel's own screens as tilted cards in depth with the install
  command in front, then an end slate.

It renders out of the box, silent, with a placeholder mark and a placeholder product UI drawn in React.

## Run

```sh
npm i --no-package-lock
npm run dev                                   # Studio preview
npx remotion still src/index.ts Flow out/check.png --frame=540
```

| File | What |
|---|---|
| `src/brand.ts` | every brand value: copy, palette, fonts, mark geometry, bed fits, audio switches |
| `src/Mark.tsx` | placeholder mark (dot + bar) and a mark-plus-name lockup |
| `src/App.tsx` | placeholder product UI (`App`, at take size 4320x2580), synthetic click `EVENTS`, wall `Thumb`s |
| `src/Flow.tsx` | morph flow: `Win`, `Wall`, `Words`, `Roll`, `Typed`, scenes |
| `src/Reel.tsx` | card swing: `swing`, `Panel`, `Install`, `Slate`, click and swish pins |

## Shot list

Flow, beat = 60/124 s = 14.52 frames. Scene lengths live in `SCENES` in `src/Flow.tsx`.

| Scene | Beats | Seconds | What happens | Component |
|---|---|---|---|---|
| open | 0-12 | 0.00-5.81 | Mark grows into a panel on the drifting wall, lockup on beat 2; panel becomes a circle while the tagline sharpens in (beat 5), two rings expand, closes to a dot on 12 | `Open` |
| ask | 12-23 | 5.81-11.13 | Dot opens into an assistant chat; prompt types beats 1-3, sent on 3.5, one tool row per beat (4, 5, 6), command types beats 7-9, card closes | `Ask` |
| count | 23-33 | 11.13-15.97 | Dot floods the frame dark, count rolls and lands on beat 4 of the scene (the kick's return in the source bed), frame shrinks into a card on the wall | `Count` |
| feat | 33-43 | 15.97-20.81 | Wall carries on; one feature line per 3 beats; wall closes to a circle, then a dot | `Feat` |
| time | 43-56 | 20.81-27.10 | 70 dots gather around a number that lands on beat 4; they leave at 8.5; the proof line sharpens in at 9.5 | `Time` |
| ship | 56-66 | 27.10-31.94 | Dot opens into the take (whole view), card grows tall while the crop eases onto one control (beats 3-5) | `Ship` |
| close | 66-75 | 31.94-36.29 | Closing line, then the dot opens into the wall panel with the lockup, domain under it (mirror of the open) | `Close` |

Reel, beat = 60/123 s = 14.63 frames, swing half-length H = 7 frames. Lengths live in `SHOTS`,
`INSTALL_BEATS`, `SLATE_BEATS` in `src/Reel.tsx`.

| Scene | Beats | Seconds | What happens |
|---|---|---|---|
| title card | 0-6 | 0.00-2.93 | First card shows the whole UI; the UI-type title and lockup slide in sideways from frame 0 riding on the card |
| feature 1 | 6-15 | 2.93-7.32 | Swing in; label, then the line sharpens in after the card lands; take shows the filter popover |
| feature 2 | 15-21 | 7.32-10.24 | Owner menu |
| feature 3 | 21-29 | 10.24-14.15 | Detail sheet slides in |
| feature 4 | 29-36 | 14.15-17.56 | Dialog |
| install | 36-43 | 17.56-20.98 | Six take tiles in depth, camera pushes through, command card in front, install line |
| slate | 43-49 | 20.98-23.90 | Item type, the title slides in sideways, domain (or a comment keyword), lockup |

## Swap in your brand

1. Fill `src/brand.ts` from your brand profile: `name`, `tagline`, `domain`, `command` (from public docs),
   `palette`, `font` (CSS family names; load a self-hosted face with `@remotion/fonts` if you have one),
   `mark` geometry, and all `flow` / `reel` copy. Copy brand lines verbatim; name the UI type, not the item.
2. Mark: edit `BRAND.mark`, or replace `Mark` / `Lockup` in `src/Mark.tsx` with your SVG. Keep it flat.
3. Bed: put your licensed track at `public/bed.wav`, run the beat-grid fit, set `music` (Flow) and
   `reelMusic` (Reel) to its BPM and the kick you pick as beat 0, then `audio.bed: true`. If both reels use
   one bed, give both the same numbers. Never re-cut the bed to fit; change scene beats instead.
4. Voice (Flow only): one line per scene at `public/vo/01-open.wav` ... `07-close.wav`; update the seconds in
   `VO`; resize each scene to its line rounded up to whole beats; `audio.voice: true` (the bed ducks).
5. Sound effects (Reel): `public/sfx/click.wav`, `swish.wav`, `logo-hit.wav` from your own allowed set, then
   `audio.sfx: true`. Clicks come from `EVENTS`, mapped through each shot's playback rate.
6. Product: replace `<App t=... />` with an `OffthreadVideo` of your real take at 4320x2580 (or rescale
   `TAKE`), replace `EVENTS` / `LAYERS` with the take's real click log, and re-measure every crop
   (`SHOTS[].c`, `cw`, `WHOLE`, `CLOSE`, `TILES`) off stills so crop edges land in clean gaps. Replace
   `Thumb` with your real screens for the wall.

## Never change

- The clock: `beat(k)`, scenes as whole beats, every move starting on a beat and lasting a whole or half
  beat; `SIXTEENTH` word cadence.
- `Win`: keyframes eased with `bezier(0.83, 0, 0.17, 1)`, turning into an ink dot under 150 px; content
  leaves half a beat before a window closes so a shrinking window never crops it.
- `Words`: blur 12 to 0, rise 0.32em, grey to ink; every word exists from its scene's start.
- `Roll`: digits land left to right one per eighth, the last on the given beat.
- The swing: rotateY 78 deg, translateX 460, H = 7, card plus label plus line turn as one panel; the line
  starts only after the card lands.
- Deterministic frames only: no random calls or wall-clock time; the dot field uses a seeded generator.

## Format rules

From `references/formats/reels.md`: B1 (whole beats, cuts within 1 frame of an onset), B4 (licensed bed,
never spliced), M9 (every move on the beat), M2 (3 beats to read a screen), M7, M11, C2 (3D swing only on
the beat, as one panel), C4 (logos flat), W1, W3 (rounded counts), W5 (UI type titles), W7, H3 (no text
gated on opacity 0 at scene start), H4 (verbatim brand lines), H5 (no demo data), H7 (measured crops),
L1-L6, R6, S1, S2, S3, S5, P5, B6 (3 or fewer full-frame hits).

## Dropped or approximated

- Live screen takes, block thumbnails and tile stills are replaced by a React placeholder UI and placeholder
  dark thumbnails; the crops keep their take-pixel numbers, so they frame the placeholder's regions.
- The captured click log is replaced by a 10-event synthetic list in `src/App.tsx`.
- The chat mock is a generic assistant with a neutral glyph; tool rows are "Search", "Read file", "Write file".
- No font file ships (system-ui stack); no audio ships (all audio behind `BRAND.audio`).
- The source's second morph-flow variant and its board images were not carried over.
