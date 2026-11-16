# Format: UI showcase films

A film of one real UI (a block, a component, a page) that shows its craft, not a story. Four variants; pick one
per film, never mix two in one cut (M7).

| Variant | Size, fps | Length | Template |
|---|---|---|---|
| A Tilted-plane block showcase | 1920x1080, 60 fps | 40-60 s | `templates/tilted-plane-block` |
| B 3D camera build film | 1920x1440, 60 fps | set per film in the scene file | camera-rig kit (no template yet) |
| C Inspect overlay | 1920x1080, 30 fps | about 10 s, plus a still pair | `templates/inspect-overlay` |
| D Cursor character film | 1080x1920 at 60 fps (as approved; landscape optional) | about 60 s | `templates/cursor-film` |

## Shared rules

- Real UI only, captured from the real page or driven live; every size, gap and callout read from real DOM
  boxes (H7). Install the UI with its own CLI; never hand-roll it.
- Demo data inside the UI is footage, never content: titles and captions name the UI pattern (H5).
- Ease in and out; no spring overshoot on product UI (M6). Hold to read (M2). Every shot has an action (M11).
- Brand tokens only outside the UI (L1); the stage page looks like the product's own pages (L2); grain behind
  the UI, never over it (L3). Content visible by default (H3). Brand lines verbatim (H4). No em dashes (W7).
- Sound: few hits (S1), no stock, cartoon or machine sounds (S2, S3), pinned by peak (S5).
- Readable and whole: L4, L5, L6. Deterministic frames: R6.

## A. Tilted-plane block showcase

Live recording of the block (dark or light: ask before recording), slowed during capture so motion is smooth,
cut into close-ups on a tilted plane (rotateX 6-24 deg, small y and z turns), each shot holding and pushing in.

| Slot | Time | Job | Fill in |
|---|---|---|---|
| 1 Title card | 0-1.8 s | Card in the theme's colour, the block's UI type typed on with a block cursor | "<NAME> <UI TYPE>" |
| 2 Whole block | 2-5 s | Idle block, flat and full screen | |
| 3 Pieces | 5-55 s | One UI or UX detail per piece, 3-7 s each: menus, sort, selection and bulk bar, search, filters, sheets, dialogs, forms | 8-12 pieces |
| 4 Whole block | last 3 s | Flat and full again, then straight to the brand's end card | |

- Pieces dip through the card colour (0.12 s). Camera moves take 1.6 s; frame what the action opens (menus
  open below-right, sheets right, dialogs centre). Each piece starts about 0.4 s before its first action.
- Hold framings; a camera that follows the cursor continuously was "too fast" (see report).
- No depth of field here: every value tried was rejected. No dated card at the end (it goes stale).
- Captions: prefer none; if used, one per piece in a fixed bottom band naming the UI pattern ("Column header
  menu"), never on or beside the cursor.
- Sound: a soft bed and a quiet tap on real clicks and opening layers; keep the count within S1.

## B. 3D camera build film

The page captured offline (or a live component in drive mode), on a slow tilted 3D camera with shallow depth of
field (C3). Shot grammar: cut, not swept; each shot lifts from near-black in about 0.35 s.

| Slot | Job | Fill in |
|---|---|---|
| 1 Wide | Shells only (cards, header, titles). Never land the parts here | shells |
| 2-N Zoomed builds | One region per shot (about 4-4.6 s): its parts build in (rise, tick fill, wipe, count, odometer roll), camera gliding with the build; then a slow light wave lights a random subset of outlines (never all, never none) | regions, build kinds |
| Clicks and drags | A short wave on the pressed part only; one slow sweep across the card during a drag, not following the thumb | interactions |
| Last | Runs to the end of the film; no frozen tail | |

- Slow, smooth, steady: 0.7-1.8 s per layer, no snaps, no whip pans. Every wave visible and in focus in its shot.

## C. Inspect overlay

A design-tool-style inspection drawn over the live UI from measured geometry: blue selection with handles, a
layer name tag, hatched padding with values, dashed child outlines, gap marks, a fill/hug size label.

| Slot | Frames | Job |
|---|---|---|
| 1 Intro | to the first click (about frame 46) | The card at rest, the pointer arrives |
| 2 Stops | 3-5 x 52 | Outer to inner: the pointer clicks a layer, the selection glides there (20 frames), values show, dwell |
| 3 Lift | about 70 | The overlay lifts and the camera pulls back (the dark look flips to the light card) |

- Pick stops that show padding or a set gap; skip rows whose "gap" is leftover space.
- Value labels three quarters across; offsets only on a vertical stack; padding measured inside the border.
- Sound: one real click per stop, pinned to the press; no bed (feeds autoplay muted).
- Also a still pair: a zoomed inspect crop and the clean card, no label cut by the crop.

## D. Cursor character film

One drawn cursor character leads the viewer across a flat canvas in the brand's neutral: app icons grow into
the real UI, close-up live typing, a few lines of type, music only, ending on the wordmark.

| Slot | Time | Job |
|---|---|---|
| 1 Mark | 0-4 s | The brand mark alone; the cursor flies in already on screen, plays, lands on it |
| 2 Row | 4-10 s | A row of integration or item icons slides in; line 1 types in; the cursor clicks to add |
| 3 Into the app | 10-13 s | One icon grows around its centre and becomes its app (the icon hands over to the UI inside its mask) |
| 4 Demos | 13-50 s | 2-3 demos: close-up typing with a live caret, a visual result, one extra control; a carousel slide between |
| 5 Close | 50-60 s | The row again, the brand line (verbatim) collapses into the wordmark, about 2 s of silence on the mark |

- The cursor is in every shot and reacts on the frame the UI changes. Poses swap on twos; position moves on
  eased paths, no overshoot (M6).
- Object transitions instead of cuts: about 6 hard cuts in the whole film. 3-4 lines of type in total.

## Camera

A: tilted plane, held framings, slow push, no depth of field (C3b). B: tilted 3D camera, shallow depth of field (C3). C: follows the
selection between stops, pulls back at the end. D: flat canvas, pushes into icons.

## Cards

`inspect-overlay`, `dot-cursor`, `follow-cam`, `slot-counter`, `wander-drift`, `spoken-word-highlight`.

## Pre-handover checklist

- [ ] One variant only; its spec row matches the composition.
- [ ] Every number, size and gap on screen read from the running UI (H7); no demo data named (H5).
- [ ] No spring overshoot on product UI; nothing starts at opacity 0.
- [ ] Every crop and close-up checked at native size: no sliced text or control at an edge.
- [ ] A: no depth of field, no dated end card, framings held. B: wide shot has shells only, every wave
  visible. C: clicks within 1 frame of the press. D: cursor in every shot, about 6 cuts at most.
- [ ] Sound count within S1, pinned by peak.
- [ ] Stills via `scripts/stills.py`; clean-context review per `references/qa.md` for anything over 15 s.
- [ ] Studio preview handed over; no render unless asked this turn (H1).
