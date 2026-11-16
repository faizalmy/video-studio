# list-short

## What it is

A vertical list Short (1080x1920, 30 fps, about 39 s with the placeholder script): N items in one Short, one
round per item, every move anchored to a word of the voice. The hook opens on a fanned deck of every item with
the whole promise readable on frame 0; each round is a title card (ordinal, item name, install command), then
the item's UI driven by captured pointer steps under a karaoke caption; the close repeats the promise with the
mark. The placeholder ships three items drawn as neutral React UI (Rows, Search, Settings) so it renders with no
assets.

## Run

```
npm i --no-package-lock
npm run dev                                  # Studio: Main, plus Beats/Beat-N per scene
npx remotion still src/index.ts Main out/check.png --frame=430
```

## Shot list

Seconds come from the estimated word times in `src/beats.ts` (155 wpm); they move when you drop in real ones.

| Scene | Anchor words | Seconds | File |
|---|---|---|---|
| 1 Hook deck | whole line on screen at 0; bottom lines on "each one", "one command"; top card drags a row from frame 4 | 0.0-8.7 | `Scenes.tsx` HookDeck |
| 2 Round: list | title on "the sortable", command bar at its end; body on "drag a row"; drop after "move it" | 8.7-16.6 | `Scenes.tsx` ROUNDS[0] |
| 3 Round: search | title on "the search"; body on "type a word"; typed state on "filters" | 16.6-23.2 | ROUNDS[1] |
| 4 Round: settings | title on "the settings"; body on "flip a switch"; second switch on "the change" | 23.2-29.4 | ROUNDS[2] |
| 5 Close | "all three", "on your site", "one command", "and the code"; 1.5 s hold | 29.4-38.8 | `Scenes.tsx` Close |

Files: `brand.ts` (all brand values), `Mark.tsx` (placeholder mark), `beats.ts` (script and word times),
`beat.ts` (voice clock: `words(n).at`, `times`), `Kit.tsx` (Build, Lines, Capture scrub, pointer sounds, Wipe,
DropOut, CommandBar), `captures.tsx` (synthetic capture manifests and the placeholder UI they drive),
`Scenes.tsx` (hook, rounds, close, Main).

## Swap in your brand

1. Fill `src/brand.ts` from your brand profile: palette, font families, command, domain, footer. Copy every
   line of brand text verbatim from the brand's own pages (H4). Load a licensed font with `@remotion/fonts` if
   the brand needs one; the template uses CSS family strings only.
2. Replace `Mark.tsx` with your real mark (flat, no tile behind it).
3. Write the script in `src/beats.ts`, one beat per scene. Keep the anchor phrases in `Scenes.tsx` in step: a
   missing phrase throws `Beat n: "..." is not in the voice` on purpose.
4. Generate the voice (one call for the whole script, `references/voice.md`), cut one wav per beat to
   `public/voice/01.wav`, `02.wav`..., run Whisper on each, and replace each beat's `words` with the alignment
   (`[word, start s, end s]`, lowercase, punctuation stripped) and `dur` with the wav length
   (`references/beat-sync.md` section 4). Then set `BRAND.audio.voice = true`.
5. Real captures: record one screenshot per pointer step of the real product plus a manifest
   (`{clip: {width, height}, frames: [{file, x, y, down, label}]}`). Put them in `public/capture/<name>/`, import
   the manifests into `captures.tsx`, and in `Kit.tsx` `Capture` replace `<Mock ... />` with an `<Img>` per frame
   (frame a at full opacity, frame b at opacity f, the next frame mounted at 0 so playback never flashes).
   Keep the labels the keys reference (`press`, `drop`, `focus`, ...), or rename both.
6. Optional sound: `public/bed.wav` plus `BRAND.audio.bed`; `public/sfx/{click,grab,drop,swish,snap,logo-hit}.wav`
   plus `BRAND.audio.sfx`, with each file's peak offset in `PEAK` (`Kit.tsx`). No audio files ship.

## Never change

- The voice clock: moves land on `words(n).at(...)`, never on raw frames; anchors must throw when missing.
- Hook frame 0: the deck has landed (`deckAt = -40`) and the whole hook line is on screen.
- Capture scrub by pointer travel (the cursor never teleports) and sounds read off the press flags.
- Keys strictly forward in time (`mono`), cards inside the 940 x 740 box, captions at most 800 px wide inside
  x 140-940, everything inside y 220-1440.
- Words build from grey to ink with no element gated on opacity 0 for longer than its first frames (H3).

## Format rules

From `references/formats/shorts.md`: M1, M2, M7, M11 (pace); C1, C5 (camera); W1-W5, W7, H4, H5 (words, never
the demo data); V1-V5, V7, V8 (voice); P1-P5 (pitch); K1 (captions); S1, S2, S3, S5 (sound); L1-L6 (look);
B6, B7, H3, R6 (sync and frames). Every Short is over 15 s, so a clean-context review per `references/qa.md`.

## Dropped or approximated

- Captured product frames, their manifests and the capture/build scripts are dropped; synthetic manifests drive
  a placeholder UI instead. Word times are estimated, not measured.
- The source's trial hook variants, the line counter, star bullets and dotted-grid hook are dropped; the newer
  deck hook and karaoke caption are kept. Three items instead of five.
- The shipped webfont is dropped in favour of `BRAND.font` family strings.
