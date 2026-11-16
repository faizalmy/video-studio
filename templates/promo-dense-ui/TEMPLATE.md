# promo-dense-ui

## What it is

A 50 s landscape release promo (1920x1080, 30 fps, 1,510 frames) cut on a music bed's beat grid. Small, dense UI
motion carries every transition: a glyph line and a wall of screens collapsing into the mark, a prompt sent into a
colour wash, a window sliding beside its file tree, chips smearing into streaks that land on event bars, a code
line shrinking into its file, a macro crop with whip pans, a tile mosaic, a cut ladder of floating windows, and the
mark building from the prompt bar. The product takes are placeholder screens drawn in React
(`src/lib/screens.tsx`); swap in your own takes. Renders silent out of the box.

## Run

```bash
npm i --no-package-lock
npm run dev                                   # Studio preview
npx remotion still src/index.ts Promo out/check.png --frame=755
```

## Shot list

Beat n sits at `bedOffset + n * 60 / bpm` seconds (defaults: 0.9675 s, 124 BPM, so one beat = 14.516 frames).
Every cut is a beat number in `src/Promo.tsx`; seconds below are the rounded cut frames / 30.

| # | Shot | Beats | Seconds | File |
|---|---|---|---|---|
| 1 | Opener: line builds word by word in `< >`, glyphs, code flashes, wall of screens collapses into the mark's bar outline | 0-7.5 | 0.00-4.60 | `lib/fx.tsx` Opener |
| 2 | Brand flash: the bar's fill and the dot drop into the outline | 7.5-11.5 | 4.60-6.53 | `shots/BrandBuild.tsx` (start 38) |
| 3 | Ask: prompt types, pointer presses send (glyph spray over the wash after it) | 11.5-16 | 6.53-8.70 | `shots/Type.tsx` Ask, `fx.tsx` SendSpray |
| 3b | App lands out of the wash, settles into a floating window | 16-20 | 8.70-10.63 | TakeShot `shell` |
| 3c | Window slides right and shrinks beside its file tree; the last file grows | 20-22 | 10.63-11.60 | Type.tsx Tree |
| 4a | Chips join on a link mark, smear right into streaks | 22-25.5 | 11.60-13.30 | Type.tsx Chips + fx.tsx Streaks |
| 4b | Board take under the streaks; window grows, crop zooms to one event | 25.5-32 | 13.30-16.47 | TakeShot `board` |
| 4c | The drop: rows stream in | 32-36 | 16.47-18.40 | TakeShot `rows` |
| 4d | Rows, push, wash out | 36-40 | 18.40-20.33 | TakeShot `rows` |
| 5a | Line into file: one value retyped big, shrinks into its row of the file | 40-47 | 20.33-23.70 | Type.tsx Code |
| 5b | Docs take | 47-54 | 23.70-27.10 | TakeShot `docs` |
| 6a | Macro crop, whip out | 54-60 | 27.10-30.00 | TakeShot `tone` |
| 6b | The lift: whip in, crop travels macro to full page | 60-68 | 30.00-33.87 | TakeShot `gallery` |
| 7a | Mosaic breaks 6b into tiles over the usage take | 68-76 | 33.87-37.73 | fx.tsx Mosaic, TakeShot `usage` |
| 7b | Trend take out of a wash | 76-84 | 37.73-41.60 | TakeShot `trend` |
| 8a | The break: install command types, CLI lines | 84-88 | 41.60-43.53 | Type.tsx Install |
| 8b | Cut ladder: four floating windows, one per beat, last one washes | 88-92 | 43.53-45.50 | TakeShot x4 |
| 9 | Mark builds from the prompt bar; name letter by letter; domain rises; hold | 92-102 | 45.50-50.33 | BrandBuild |

Overlays across cuts: SendSpray at 3 + 48f, Streaks at 3c + 33f (44f), Mosaic at 7a (24f). Music stops (3f fades):
before 5a's line shrink, before the 6b whip, under the install typing, under the mark build.

## Swap in your brand

Everything brand-specific is in `src/brand.ts`; fill it from your brand profile:

| Brand profile | `brand.ts` |
|---|---|
| Name, domain, verbatim tagline | `name`, `domain`, `tagline` |
| Install command from your public docs | `command` (typed in 8a; CLI output lines in `copy.installOut`) |
| Opener line (verbatim) | `copy.opener` (`[frame, text so far]`; keep the frames, they are beats -1..2) |
| Palette | `palette` (stage, ink, muted, surface, line, accent), `screen` (placeholder UI), `wash` |
| Type | `font.display`, `font.body`, `font.mono` (CSS families; load your font with `@remotion/fonts` if self-hosted) |
| Logo | `mark` geometry, or replace `src/Mark.tsx`; the opener's collapse target `RING` and the build both read from it |
| Music (licensed) | `public/bed.wav`, then `music.bpm` and `music.bedOffset` from your grid fit; set `audio.bed: true` |
| Voice | `public/voice/line-01.wav`..`line-14.wav`, update `VOICE` / `VOICE_LEN` in Promo.tsx; `audio.voice: true` |
| Allowed sounds | `public/sfx/<name>.wav` per the `PEAK` table, measure each file's peak; `audio.sfx: true` |

Product takes: replace `<ScreenBase>` in `lib/take.tsx` with an `OffthreadVideo` of your take (the comment there shows
the exact call), rename `TAKES`, and re-frame the take-px crops `C` in Promo.tsx on what each shot is about. For the
wall and mosaic use stills of the same takes. Read the board's event-bar rects off a still of your take into
`BOARD_BARS` so the streaks land on real targets. Rows in `SFX` with raw frame numbers were take events: re-map them.

## Never change

- Cuts as beat numbers through `beat(n)`; never write a raw cut frame. Retiming to a new bed is two numbers.
- The match cut: the wall collapses into exactly the outline BrandBuild shows at its frame 38 (`RING` in Mark.tsx).
- The whip-out ease `t*t` (a stronger ease-in reads as a cut) and the horizontal-only whip blur.
- Wash only as a transition (16 frames or less); never as a background.
- Every scatter is `hash(i, salt)`; no random calls, no clock reads.
- Easing presets and spring configs in `lib/Polish.tsx`; the 2-frame press curve; the 6-frame crossfade in Code.
- No captions in this landscape promo; no spring overshoot on product UI.

## Format rules

From `references/formats/promos.md`: pace M1, M2, M5, M6, M7, M11; beat B1, B2, B4, B6 (3 or fewer full-frame
hits: the collapse and the mosaic count); sound S1, S2, S3, S5, S6; captions K2; truth H3, H4, H5, H7, R6; look
L1-L6; words and voice W1, W3, W7, V1-V5; references P4, P5.

## Dropped or approximated

- Live takes, page stills and the real logo are replaced by drawn placeholder screens and a dot-plus-bar mark; the
  in-take clicks and drags (and their sounds' frames) have no visible action until you add real takes.
- The logo build drops the bar's fill and the dot into a bar outline instead of a letter into a ring; the wordmark
  is live text with an estimated width (`NAME_W`), not measured glyph paths.
- No audio, font or image files ship; the companion 9:16 Short composition was not ported.
