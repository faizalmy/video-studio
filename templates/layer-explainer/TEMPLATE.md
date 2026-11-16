# Template: layer explainer

A narrated explainer built entirely in Remotion from UI layers, no screen recording: a grey canvas, one white app
panel whose table changes in place, a camera that always drifts and pushes onto the part being talked about, blur
focus that also dims, callouts (bar, bracket, band, wash), cut-out popups that rise in place, a drawn cursor that
shows only during interactions, and serif section cards. Every move is anchored to a word of the voice.

3840x2160, 30 fps. `Main` is the whole edit with the voice; `Beat-N` compositions hold one scene each.
It renders out of the box: the layers are drawn in React (`src/PlaceholderTable.tsx`) and `src/beats.json` holds
sample word times. No audio ships; each beat's voice is mounted only if its wav exists.

```bash
npm i
npx remotion studio src/index.ts
npx remotion still src/index.ts Main out/check.png --frame=200 --scale=0.25
```

## Shot list (the sample, `src/beats.json`)

| Frames | Beat | Anchor word | Move |
|---|---|---|---|
| 0-78 | 1, silent pre-roll | | Section card: huge tonal numeral, title typed word by word (each word lands blurred and pale, sharpens to ink); the panel bleeds up from the bottom edge tilted 24 deg |
| 86 | 1 | (voice start) | The camera rises out of the card onto the whole panel, tilted 5 deg: one object, no cut |
| 105 | 1 | "plain table" | Settle on the whole panel |
| 184 | 1 | "same plain text" | Push onto row 2; everything else blurs and dims |
| 292 | 1 | "chip" | Status cells change one by one (chip dot grows in, label pushed right, rows 2 frames apart), then a wash on the column |
| 350 | 1 | "line up" | Balance cells slide to the right edge; a band draws down the column |
| 418 | 1 | "a total" | Push onto the footer; a dashed bracket pops round the total |
| 511 | 2 | "the filter" | The cursor glides to the status filter |
| 535 | 2 | "opens its menu" | Click; the menu rises out of the panel and sharpens as it lands |
| 631 | 2 | "pick a status" | Click; a bracket on the item; the table crossfades to the filtered state |
| 684-750 | 2 | "table follows" | Pull back to the whole panel |

## Swap in your brand

`src/brand.ts`: `font.display` (the section cards), `font.sans` (placeholder UI), `palette.callout` (bars, brackets,
bands, washes; pink by default), ink and muted for the placeholder. The canvas grey and the white panel are the
look; keep them unless the brand profile says otherwise.

## Swap in your own capture and voice

1. Build a stage page that renders your real component in numbered teaching states (same row height in every
   state, light theme). Screenshot each state at 3x as a panel layer and each popup or control alone as a cut-out
   (hide everything else with `visibility: hidden`, show only the target, wait 300 ms). Put the PNGs in
   `public/layers/`.
2. In `src/kit/stage.ts`, register each layer with `file` instead of `render`, its `size` in layer px, `atInPanel`,
   and its rects (toolbar, rows, columns: measured from the DOM at capture time, x3). Brackets go on the text's own
   ink box, measured on the image, never on a whole column rect.
3. Voice: one wav per beat in `public/voice/`, then write `src/beats.json`: per beat `wav`, `dur`, `pre` (silent
   seconds for a section card), `hold`, and the Whisper `words` as `[word, start, end]` in seconds, lower case.
4. Anchor every move with `words(n).at("phrase")`. It throws when the phrase is not in the voice, so a script
   change fails the build instead of leaving a move floating. Numbers come back from Whisper as digits: anchor on a
   neighbour word. Two anchors under about 20 frames apart can break a key list: move the action earlier.

## Never change

- The camera never stops (`wander`); `drift={0}` only on purpose.
- Change cells one by one (`CellMorph`), never by crossfading the whole table; the States swap lands at `morphEnd`.
- Card height holds while a state shows and eases only during the fade to the next.
- Focus dims as well as blurs; lifted pieces go in `above` so the focus pass never blurs or clips them.
- Popups and words blur in from a visible state; nothing waits at opacity 0 for a reveal to fire.
- The cursor shows only during an interaction and is a drawn arrow, never a screen crop.
- Show each item while it is said: a change lands within 0.5 s of its word.

## Ledger IDs that bind it

H3, H5, H7, M1, M2, M6, M11, C1, C5 (zoom on the part being talked about), V7, V8, B7 (change within 0.5 s of its
word), L3 (grain on the substrate only), L4, L6, R6, W7, H1.

## What this template dropped from its source

The stage app, both layer capture scripts and the beats builder (tied to one product's pages and one voice
pipeline), the agenda, row-push and lift scenes, the brand outro lockup, and the font files. The kit pieces for
them (`RowPush`, `Lift`, `ClipLayer`) are still in `src/kit/`.
