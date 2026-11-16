# Template: cursor character film

A music-only film of about 60 s led by one cursor character: the brand mark's dot. It leads the viewer across a
flat canvas, lands in the mark, walks a row of item thumbnails while the category heading types in, presses Add
on a dialog (a small neutral burst), then each item grows into an app window where the dot becomes the caret,
types a prompt close up, sends it, and works the UI in the pane; a carousel slides between demos; the close types
the tagline and folds it into the wordmark, with the dot landing in the mark's seat. Format D in
`references/formats/showcases.md`.

1080x1920 vertical, 60 fps, composition `Film` (the source film's size and rate; the format doc names a 4K
render at 24 or 30 fps, so change the composition and `FPS` in `src/timing.ts` if you need that). Every scene
boundary is on a kick of the bed's tempo (`brand.music.bpm`). It renders out of the box: thumbnails, the pane UI
and its pointer path are drawn stand-ins. No audio ships; it renders silent.

```bash
npm i
npx remotion studio src/index.ts
npx remotion still src/index.ts Film out/check.png --frame=1241 --scale=0.5
```

## Shot list (beats at 116 BPM, 31.03 frames each)

| Beats | Time | Scene | What happens |
|---|---|---|---|
| 0-8 | 0-4.1 s | Intro | Frame 0 is close on a cell in the app's preview pane; the dot presses it, the grid answers; the camera pulls back to the pane, pans to the chat, the window folds into a thumbnail and the dot flies up to land as the mark's dot |
| 8-16 | 4.1-8.3 s | Row | Thumbnails arrive on the kicks in a 3-column grid, washed out to full; the heading types in word by word; the dot walks the row |
| 16-20 | 8.3-10.3 s | Connect | Thumbnails scatter to a loose cloud, a dialog rises, the dot presses Add (burst), everything gathers into one thumbnail |
| 20-48 | 10.3-24.8 s | Demo 1 | The thumbnail grows into the app window; the dot becomes the caret and types the prompt close up; send; tool line, widget, reply; the pane slides in and the camera pans onto it, leaning toward the pointer |
| 48-52 | 24.8-26.9 s | Carousel | Thumbnails slide sideways to the next item; the dot bobs over the centre |
| 52-72, 76-100 | | Demos 2 and 3 | Same grammar with chat history; demo 3 adds status lines with live timers |
| 72-76 | | Carousel | |
| 100-104 | 51.7-53.8 s | Rows | Six rows of thumbnails slide in opposite directions; the dot runs down the middle |
| 104-116 | 53.8-60 s | End | The tagline types in on two lines, folds and blurs away; the wordmark letters rise; the dot lands in the mark's seat; the site line; silence on the mark |

Knobs: `CPS` frames per typed character and `G`, `OUT` grow and shrink in `src/Demo.tsx`; `zoom` per demo in
`src/Film.tsx`; `KickBump` scale (0.003) in `Film.tsx`; `FILM_BARS` in `timing.ts`.

## Swap in your brand

Edit `src/brand.ts`: name, site line, heading and tagline (both verbatim from your site), palette (neutral ink
scale and the stage colour), font stacks, the mark's paths and its dot seat (`mark.dot`: the cursor lands there,
so the ring path must leave room for it), the bed file, its BPM and the offset into the file where frame 0 sits on
a kick.

## Swap in your own capture

1. Capture your real UI per demo: one jpg per step plus the pointer in css px, written to `public/cap/<slug>/000.jpg...`
   and to `src/cap.json` (`{ w, h, dpr, frames: [{ x, y, press }] }` per slug). Set `CAPTURED = true` in
   `src/Capture.tsx` and `CSS_W`, `CSS_H` to your capture's css size.
2. Thumbnails: `public/thumbs/<slug>.webp` (3:2) and `USE_IMAGES = true` in `src/kit.tsx`.
3. If the film shows a real app around the pane, rebuild `src/App.tsx` from that app's real layout; the neutral
   mock stays only if the product really is a chat. Never show a product UI the brand does not have.
4. The hook cell (`CELL` in `src/Scenes.tsx`) and `HOOK_STEP0` / `HOOK_RATE` must match where and when your capture
   presses in the hook demo.
5. Music: your own licensed bed at `public/bed.wav` (or the file `brand.ts` names). No sound effects in this format.

## Never change

- The cursor is in every shot and reacts on the frame the UI changes; it stretches with speed, squashes on a
  press, and becomes the caret to type. It never becomes an arrow.
- Object transitions instead of cuts (thumbnail into window, window into thumbnail, carousel): about 6 hard cuts.
- Three or four lines of type in the whole film, all verbatim; the close holds about 2 s of silence on the mark.
- No glow, gradient, grid or fake window chrome; the canvas is flat; colour only from the UI and the brand.
- Eased paths, no overshoot on product UI. Content visible by default: messages rise into place from a visible state.

## Ledger IDs that bind it

C4 (logos stay flat), M6, M7 (one variant per cut), M11, B1-B3 (cuts on the beat grid), S1 (here: no sound effects),
S2, H3, H4 (verbatim brand lines), H5, L1, L2, R6, W7, H1.

## What this template dropped from its source

The capture recorder and frame-strip helper, the sound effect hits, the background of another company's marks,
the brand's own logo geometry and fonts, and the third-party reference stills. The chat app mock is now neutral.
