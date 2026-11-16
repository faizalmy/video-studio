# Template: tilted-plane block showcase

A 40-60 s film of one UI block (a data table, a board, any full-page block). The live block fills the frame on a
tilted plane, each piece shows one UI or UX detail, the camera holds its framing and pushes in slowly, pieces dip
through the card colour, and the film ends on the brand end card. Format A in `references/formats/showcases.md`.

1920x1080, 60 fps. Compositions: `BlockCut` (dark) and `BlockCutLight` (light), same edit list.

It renders out of the box: the take is `src/PlaceholderBlock.tsx`, a neutral records table drawn in React that
reacts to `public/take/events.json` the way a recording would. No audio ships; it renders silent.

```bash
npm i
npx remotion studio src/index.ts
npx remotion still src/index.ts BlockCut out/check.png --frame=498
```

## Shot list (the sample edit, `public/take/beats.json`)

| Output time | Piece | Take seconds | Shot |
|---|---|---|---|
| 0-1.8 s | Title card, "SAMPLE DATA TABLE" typed in spaced capitals (24 chars/s), block cursor | | |
| 1.8-3.4 s | Whole block, flat and full screen | 0-1.6 | `s 0.44`, no tilt, `cut` |
| 3.4-6.8 s | Row hover state | 1.6-5.0 | close-up, `rx 16, rz -5`, then a 1.6 s move to `rx 12, ry 6` |
| 6.8-10.2 s | Column header menu | 5.0-8.4 | menus open below-right of their button: aim `c` there |
| 10.2-15.2 s | Row selection with a bulk action bar | 8.4-13.4 | wider (`s 0.5`) so the checkboxes and the bar both fit |
| 15.2-19.2 s | Search input | 13.6-17.6 | header and stat cards |
| 19.2-24.2 s | Side sheet with tabs | 18.4-23.4 | sheets open on the right |
| 24.2-25.8 s | Whole block again | 23.4-25.0 | flat, `cut` |
| 25.8-29 s | Brand end card (`END_CARD` 3.2 s) | | |

Knobs at the top of `src/BlockCut.tsx`: `MOVE` 1.6 s per camera move, `FADE` 0.12 s dip, the slow push
`0.012` per second while a framing holds, the card's 24 chars/s.

## Swap in your brand

Edit only `src/brand.ts`: name, verbatim tagline, palette (`ground` is the end card), font stacks, the mark's
paths and dot, the music file and its level. The card and caption type use `font.mono` and `font.sans`. To use a
licensed face, add an `@font-face` in `Root.tsx` pointing at a file you put in `public/`.

## Swap in your own capture

1. Record your block at 0.2x speed with a drawn cursor, logging each action as
   `{ t, kind: 'hover'|'click'|'grab'|'drop'|'key'|'type', box: [x, y, w, h] }` in take px (CSS px x your device
   scale). Encode `take.mp4` (master) and `take-proxy.mp4` (half size, for the Studio) at 60 fps.
2. Put `take.mp4`, `take-proxy.mp4`, `events.json` and your `beats.json` in `public/<slug>/`.
3. Set `"take"` in `beats.json` to the recording's size and render with
   `--props='{"slug":"<slug>","video":true}'`. The placeholder is no longer used; delete it when you like.
4. Write `beats.json`: `segments` (cards and `{ take: [from, to], cap }` pieces, each starting about 0.4 s before
   its first action), `shots` (`{ t, c, s, rx, ry, rz, cut }` in take time and take px; the first shot of each
   piece has `cut: true`), and optional `sfx` (`{ e: event index, dt, s: file in public/sfx/, v }`) for a layer
   that opens or closes.
5. Sounds, all optional and all yours: `public/bed.wav` (or the file `brand.ts` names), `public/sfx/click.wav`
   for real clicks, `grab.wav`, `drop.wav`, `swish.wav`, `snap.wav`. Each is mounted only if it exists.

## Never change

- No depth of field: the blur pass was removed on purpose (every value tried was rejected).
- Hold framings with the slow push; never a camera that follows the cursor.
- Pieces dip through the card colour; words live on cards, captions only in the fixed bottom band.
- No dated card at the end (it goes stale): the last take piece cuts straight to the end card.
- No tick per typed letter and no sound per hover or per layer by default: few hits.
- Captions name the UI pattern, never the demo data inside the block.

## Ledger IDs that bind it

C3b (camera, no depth of field, no dated card), S1 (sound budget), S2, S5 (pin by peak), H3 (content visible),
H5 (demo data is not content), H7 (real UI, real geometry), L1, L2, L3, M2 (hold to read), M6 (no overshoot on
product UI), M11, R6 (deterministic frames), W7 (no em dashes), H1 (render only when asked).

## What this template dropped from its source

The Playwright recorder (`record.mjs`), its action scripts, the overlay measurer, the deflicker, light-take retimer
and sfx draft/check helpers: they were tied to one site's previews. The caption styles that rode the cursor (tag,
lower, callout) and the depth-of-field code were rejected in review and are gone.
