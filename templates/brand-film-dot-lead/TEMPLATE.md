# brand-film-dot-lead

## What it is

A logo-led brand film, 1920x1080 at 60 fps, about 62 s. One canvas, one ink, and one element of the mark (the dot)
leads every move from frame 0 to the last frame: it flies in on a thin line, becomes a caret and types the brand's
line, opens into the mark's frame, draws the mark from its own measured geometry, tours the site as the cursor,
draws the wordmark letter by letter, drives four product views, holds while the mark is drawn three other ways, and
lands home in the final lockup. Sections hand over with a rising-page wipe, not a hard cut.

The story runs on a SLOW clock: one story beat = two music beats (`SLOW = 2`), so every count in the scenes is in
story frames and still lands on a music beat. `b(n)` is story beat n snapped to the kick (half beats); `real(n)` is the
same beat in film frames, used for audio and `Sequence` offsets; `ramp()` is the only way anything animates (from/to
on the sixteenth grid; a `calm` ramp splits into one push per kick). `KickBump` scales the whole frame +0.8% on each
kick in scenes marked `kick`, and never inside `still` ranges.

It renders out of the box with a placeholder mark (a faint rounded frame, a bar and the dot), a placeholder wordmark
("NAME"), a placeholder site page and four placeholder product views, all drawn in React. No audio ships.

## Run

```
npm i --no-package-lock
npm run dev                                        # Studio preview
npx remotion still src/index.ts BrandFilm out/check.png --frame=1500
```

Composition id: `BrandFilm`. Files: `src/brand.ts` (all brand values), `src/Mark.tsx` (mark geometry and the flat
mark), `src/lib.tsx` (clock, `b`, `ramp`, `Flight`, `Wipe`, `Dim`, `Lead`, lockup), `src/Film.tsx` (the SCENES list,
KickBump, audio), `src/ui.tsx` (placeholder site and product UI), `src/scenes/*.tsx`.

## Shot list

The film is the `SCENES` list in `src/Film.tsx`; start beats add up for you. Seconds below are at 116 BPM, SLOW 2.

| Scene | Story beats | Seconds | What happens | File |
|---|---|---|---|---|
| line | 0-8 | 0.00-8.27 | Dot already on screen at frame 0 on a thin line, flies to centre, becomes the caret; the tagline lands word by word (one per half beat), the domain types under it, both collapse | `scenes/line.tsx` |
| opening | 8-11 | 8.27-11.37 | Impact on 8. Dot opens to a disc, empties to a line, squares up into the mark's frame; a dimension counts to 100 | `scenes/opening.tsx` |
| construct | 11-20 | 11.37-20.70 | Rulers, guides, construction circles, measured dims and leaders; the dot runs down the bar as it draws, then onto its place; zoom in 4.4x, pan to the dot, out; layers leave one per kick; solid mark on 20 | `scenes/construct.tsx` |
| site | 20-32 | 20.70-33.10 | Slam on 20. Mark holds flat, zooms out to the site's nav logo; tilted macro tour (headline dissolve, second word, button, theme toggle); the toggle click lands on the slam at 28 and the page goes dark; camera dives to the wordmark's first letter | `scenes/site.tsx` |
| wordmark | 32-36 | 33.10-37.23 | Impact on 32. One letter per beat: outline draws with nodes and handles, the filled letter beside it, height and width measured; page rises over it | `scenes/wordmark.tsx` |
| product | 36-49 | 37.23-50.70 | Impact on 36. Four views (Rows, Overview, Flow, Schedule), 3 beats each, 4 for the last; title rises letter by letter, the dot is the cursor making one drag, dims drawn outside the UI; the last wipes to ink and the dot flies home | `scenes/product.tsx` |
| looks | 49-52 | 50.70-53.80 | Impact on 49. Kick stops. The mark as its own path data, as halftone, as construction lines; the dot never moves | `scenes/looks.tsx` |
| final | 52-60 | 53.80-62.07 | Bar and frame draw from the dot, the lockup lands, letters settle on the slam at 56, the tagline and domain hold | `scenes/final.tsx` |

Sync points (the spine): impacts on 8, 32, 36, 49; slams on 20, 28, 56. Moving one means re-pinning the shots and
sounds around it.

## Swap in your brand

All values live in `src/brand.ts`; read them from the user's brand profile, never guess.

1. `tagline`, `domain`: verbatim from the brand's site (H4). The line scene budgets about 5 words.
2. `palette`: the brand's own neutrals only (L1). `canvas` and `ink` carry the film; `accent` is ink on dark scenes.
3. `font`: the brand's own face. For a font file, load it in `src/Root.tsx` with `@remotion/fonts` and name its family.
4. `mark`: measure the real logo in a 100 x 100 box. The template's construction understands a frame, a bar and a
   dot; for a different mark, replace `Mark.tsx`'s paths and the `GUIDE_*`, `CIRCLES`, `W_DIMS`, `W_LEADS` lists in
   `scenes/construct.tsx` with the real logo's own numbers. Keep the lead element as the thing every scene hands on.
5. `wordmark`: the real wordmark's outlines (absolute M L H V C Z paths), one entry per letter. Change the
   `wordmark` scene's beats to the letter count.
6. Site and product: replace `ui.tsx` with real captures (one screenshot per step) and put their measured boxes in
   `OBJ_META` (site) and `LIVE` / `WITH_UI` dims (product). Labels stay outside the UI.
7. Music: fit the bed's grid (`scripts/beat_grid.py`), set `music.bpm` and `music.bedOffset` so the track ends on its
   own under the last slam, save it as `public/bed.wav`, set `audio.bed: true`. Sounds: `public/sfx/impact.wav` and
   `slam.wav`, measure each peak into `PEAK` in `Film.tsx`, set `audio.sfx: true`.

## Never change

- The SLOW clock, `b()`, `real()` and `ramp()`: every story event snaps to a kick, every ramp to the sixteenth grid.
  Animate only through `ramp`. Audio and `Sequence` offsets use `real(n)`, never `b(n)`.
- The dot is on screen in every frame and hands over at the same screen position across every join (M8).
- Music plays from frame 0; no muted intro, no full-frame field on frame 0 (B3).
- KickBump only in kick scenes and never inside `still` holds (B5).
- Rising-page wipe between sections, ending exactly on the cut (M10); not a hard cut, not a white flash.
- Every number on screen is measured off the mark's geometry or real boxes (H7). No logo over product UI (C4).

## Format rules

From `references/formats/brand-films.md`: pace M2, M3, M7, M8, M9, M10, M11; beat B1, B3, B4, B5; camera and look C4,
L1, L3; sound S1, S2, S3, S4, S5; truth and process H4, H5, H6, H7, H8, K2, W7, P5, L5, L6, R6.

## Dropped or approximated

- The original's captured site (light and dark page plus macro patches) is replaced by `ui.tsx`'s `SitePage`, drawn
  at the patch's scale so macros stay sharp. The real product frame sequences and pointer logs are replaced by four
  React views and synthetic eased drags (`LIVE` in `scenes/product.tsx`).
- The real logo and wordmark paths are replaced by the frame + bar + dot placeholder and a geometric "NAME"; the
  construction's guides, circles, dims and leaders are derived from that geometry with the original timings kept.
- No shipped font, sound or music; the film renders silent until `BRAND.audio` flags are on.
