# Format: Release promos

A landscape promo for one release, built from live takes of the real product with small, dense UI animation:
the UI carries the transitions, and almost every fragment has a click, drag, hover or type with a visible
result. The look stays the brand's own; only motion and pacing come from the reference (P5).

| Spec | Value |
|---|---|
| Size, fps | 1920x1080, 30 fps (a 9:16 Short of the same edit is a second composition) |
| Length | about 45-55 s; one move per narration fragment of about 2 s |
| Engine | Remotion, with live screen takes of the product as inputs |
| Voice | one call for the whole script (V1, V2), lines start on their cut |

## Outline (fill in, about 50 s)

| Slot | Share | Energy | Job | Fill in | Cards |
|---|---|---|---|---|---|
| 1 Opener | 0-8% | builds | A line builds word by word while glyphs pop around; a wall of the product's real screens drifts in, clusters and collapses into the mark's lead element | the opener line (verbatim, H4), wall stills | `screen-wall-collapse` |
| 2 Mark | 8-12% | low | The mark builds from that element; the match cut is measured on the next shot's real geometry | mark | |
| 3 Ask | 12-20% | mid | A prompt types, the pointer presses send, a short colour wash, the app lands full bleed and settles into a floating window | prompt | `send-wash` |
| 4 Feature climb | 20-80% | alternating | One feature per shot, one signature move per feature, each used once | N features | see below |
| 5 Ladder | 80-90% | peak | Hard cuts through 3-4 floating app windows, one per beat, on the bed's return | 4 screens | `window-cut-ladder` |
| 6 Close | 90-100% | resolve | The mark builds, the brand's published line types in, hold at least 1 s | line from brand file | |

Moves for slot 4 (pick per feature, never repeat one as the lead move, M7):
- The window slides aside and shrinks beside its file tree; the last file grows into the next app.
- Chips snap together, smear into streaks and settle as the target UI's real bars (`chips-to-streaks`).
- A code line retyped big, then shrunk into its exact line in the real file (`line-into-file`).
- A macro crop on a detail, a whip pan into the same object in the app (`whip-macro-crop`).
- The frame breaks into tiles on a drop and the next take shows under them (`mosaic-break`).
- A pull-back through windows inside windows (`nest-pullback`).

## Filling it in

1. List the release's features; count N feature shots.
2. Budget frames: take slots 1, 2, 3, 5, 6 first, split the rest over N. Inside each shot, reserve the hold
   frames first (M2), then place the moves.
3. Alternate energy in slot 4: a dense move, then a calmer readable one. The most information-heavy shot goes
   just before the ladder.
4. Analyse the bed once and write every cut as a beat number (B1). Give the bed's own events the big moves:
   drop opens a section, lift is a whip or reveal, break is the one spoken question, return is the ladder (B2).
5. Inside a shot, put the click on a beat too: choose the take's start so the click lands on the beat frame.
6. Overlays that span a cut (spray, streaks, mosaic) live in their own list, positioned from the cut list.
7. Pick one signature transition for seams, not one repeated seven times (M7).

## Rules that bind it

- Pace: M1, M2, M5 (if a cut reads "too fast, too much sound, lost context", rebuild it calm with fewer hits),
  M6 (no spring overshoot on product UI), M7, M11.
- Beat: B1, B2, B4. Sound: S1, S2, S3, S5, S6. Captions: K2 (none in the landscape promo).
- Truth: H3 (fades only hand one visible thing to another), H4, H5, H7, R6. Look: L1-L6.
- B6: 3 or fewer full-frame hits (the mosaic and the collapse count); other accents move elements only.
- Words and voice: W1, W3, W7, V1, V2, V3, V4, V5. References: P4, P5.

## Camera

Takes are framed by a crop that can travel (macro to full, or a zoom onto one element) with a smooth ease, a
slow push on holds, and floating windows (scale under 1, rounded, self-coloured edge). Whips travel about
1100 px with horizontal-only blur; the exit uses a quadratic ease, or it reads as a cut. No spring overshoot.

## Sound

Few hits on the big moves only, about 8 per 30 s (S1): the wall, the collapse, the mosaic, the mark. Typing
gets a short tick run trimmed to the typing. No glide or riser that "sounds like a zoom" (S3), no stock or
cartoon set (S2). Pin each sound by its peak (S5). Bed from the user's licensed library (B4).

## Captions

None in the landscape promo (K2): the voice and the product UI carry it. The 9:16 Short of the same edit frames
the promo per shot (source point and scale, feathered top and bottom) and adds word-timed captions per
`references/captions.md` and the Shorts rules (K1).

## Traps

- A colour wash on a dark monochrome UI goes grey with filters alone; tint it in the same stacking context.
  Keep washes to transitions of 16 frames or less: a pastel wash as a background is a template look.
- Streaks must land on real targets: read the target bars off a still of the take, map them through the
  window scale.
- Match cuts are measured, never eyeballed (H7).
- Hash by index for any scatter; no `Math.random`.

## Templates and cards

- `templates/promo-dense-ui` (the full edit: parts, overlays across cuts, beat-grid cut list, sound, voice).
- Cards: `screen-wall-collapse`, `streak-in`, `send-wash`, `chips-to-streaks`, `line-into-file`,
  `whip-macro-crop`, `mosaic-break`, `nest-pullback`, `window-cut-ladder`.

## Pre-handover checklist

- [ ] Every fragment has an action and a visible result within 1 s; every big move has a hold after it.
- [ ] Every cut is a beat number and within 1 frame of an onset (B1); big moves sit on the bed's events (B2).
- [ ] Each signature move used once as a lead; one seam transition, not one repeated.
- [ ] Opener and closing lines verbatim from the brand file (H4); no demo data in voice or titles (H5).
- [ ] No content starts at opacity 0; no spring overshoot on product UI.
- [ ] Hit count within S1; every sound pinned by peak; bed uncut.
- [ ] Stills via `scripts/stills.py`; clean-context review per `references/qa.md`; each finding checked (R5).
- [ ] Studio preview handed over; no render unless asked this turn (H1).
