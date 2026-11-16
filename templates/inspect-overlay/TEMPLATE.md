# Template: inspect overlay

A design-tool style inspection of one UI card, about 10 s: a blue selection with corner handles, a layer name tag,
hatched padding with values, dashed child outlines, gaps in red, a guide with child offsets and a `W Fill 326px`
size chip, all drawn from measured geometry. The pointer clicks layer to layer, outer to inner; the selection
glides there and the camera follows; then the overlay lifts and the card flips to its light theme as the camera
pulls back. Format C in `references/formats/showcases.md`.

1920x1080, 30 fps, composition `Inspect`. It renders out of the box from `public/cap/inspect.json`, a sample
measured with `scripts/capture.py` from a neutral card; while that file says `"placeholder": true` the card under
the overlay is drawn by `src/PlaceholderCard.tsx` from the same geometry. No audio ships; it renders silent.

```bash
npm i
npx remotion studio src/index.ts
npx remotion still src/index.ts Inspect out/check.png --frame=120
```

## Shot list (frames at 30 fps, 4 stops)

| Frames | Slot | What happens |
|---|---|---|
| 0-46 | Intro | The card at rest in the overview framing, the pointer arrives (fades in from frame 4) |
| 46 | Stop 1 click | Panel selected: padding hatch and values, gaps, offsets, size chip |
| 98, 150, 202 | Stops 2-4 | Each leg is 52 frames: pointer flight 16f, camera move 20f, click at leg start + 22, the box glides 12f, values fade in |
| 240-310 | Lift | Overlay lifts (8f), the light card fades in (14f), camera pulls back to the overview with a slow push |

Knobs at the top of `src/Inspect.tsx`: `LEG0` (intro), `LEG` (frames per stop), `FLY` (camera move), the click at
`legStart + 22`, the 70-frame end. Stops come from the order of `targets` in `inspect.json`; no code change per subject.

## Swap in your brand

`src/brand.ts` holds the label font (`font.sans`). The overlay colours are the design tool's own (selection blue
`#0D99FF`, red `#F24822`, magenta `#E2248F` in the light canvas look) so it reads as inspection at a glance; keep them.

## Swap in your own capture

1. Serve a page that shows your real component (installed with its own CLI, with its own demo data), wrapped in an
   element you can select (default `[data-stage]`), at the width it has in its real layout. Hide dev badges with `--css`.
2. Capture (needs `pip install playwright` and `playwright install chromium`, or `--channel chrome`):
   ```bash
   python3 scripts/capture.py --url 'http://localhost:3000/card' --light-url 'http://localhost:3000/card?theme=light' \
     --stage '[data-stage]' --target 'Panel=[data-slot=panel]' --target 'Header=[data-slot=panel] > header' \
     --target 'List=[data-slot=list]' --target 'Row=[data-slot=list] > :first-child'
   # light canvas look: add --light-bg '#f7f7f6' --margin 110
   ```
   It writes `public/cap/card-dark.png`, `card-light.png` (4x, `--margin` px of page round the subject) and
   `inspect.json` without the placeholder flag, so the real captures are used.
3. Pick 3-5 stops, outer to inner, that show padding or a set gap. Skip rows whose gap is leftover space
   (`justify-between`, an auto margin): it measures as a big odd number nobody set.
4. Optional click: put a short real switch click at `public/audio/click.mp3`. Check stills at each stop
   (`clickAt(k) + 20`: frames 66, 118, 170, 222). After a render, `python3 scripts/onsets.py out/inspect.mp4`
   prints where each click sounds; each should sit 1 frame before its press.
5. Still pair: `scripts/still.py` (prints the stage box to aim the crop). Zoomed inspect crop with the size label
   inside and no label cut by the edge, plus the clean light card.

## Never change

- Every number on screen is read from the running page; never type a value into `inspect.json`.
- Value labels at three quarters across, size label centred under the box; offsets only on a vertical stack of
  2+, measured inside the border; right padding labelled only when it differs from the left.
- The light flip is two whole scenes (dark, then light faded in as one layer), never a background blended separately.
- No music bed: feeds autoplay muted and the clicks carry it. One click per stop, pinned to the press.
- No spring overshoot on the UI itself.

## Ledger IDs that bind it

H7 (real UI, real geometry), H5 (demo data is not content), H3, M6 (no overshoot on product UI), M2, S1, S5 (pin by
peak), L4, L6, R6 (deterministic), W7, H1.

## What this template dropped from its source

The app-side inspect page and overlay component (the measuring now runs inside `capture.py`), the brand font file
and the bundled click sound. `still.py` lost its framework dev-badge rule (use `--css` on capture instead).
