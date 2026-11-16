# Format: Shorts

A vertical narrated Short that sells one thing the footage proves. Three shapes share one spine:
- **How-to Short**: one item added or used, one step per sentence, footage of the real product.
- **List Short**: N items in one Short (a listicle), words building on the voice, one card per item.
- **Result-first Short**: either shape above, opened on the strangest result frame instead of the setup.

| Spec | Value |
|---|---|
| Size, fps | 1080x1920, 30 fps |
| Length | 40-45 s for about 95-110 words (V7: plan at about 155 wpm) |
| Engine | Remotion (H10). Screen takes are inputs, framed in Remotion; a motion reference means all animated |
| Cross-post safe area | all text and key UI inside y 220-1440, x 140-940; cards at most 800 px wide |

## Before any script: the pitch test (P2, P3)

Answer all four in writing, or do not pitch:
1. Would a scroller stop on frame 0? Rank candidates by "has anyone seen this before?", not by feature count.
2. Would a non-expert know what they are looking at, and why it matters, within 2 s?
3. Does the hook carry a problem from the viewer's own world, not only an odd visual? (The odd visual alone
   did not hold attention.)
4. Is this topic, format or hook already posted on the channel? List the channel's posts first; drop repeats.
Then find 2-3 real reference Shorts of this kind and map every move before writing (P4). Take their pacing and
moves, never their lines, palette or content (P5).

## Frame 0 (write it into the plan before the script is final)

- One large subject, readable at phone size; never a whole page shrunk to fit (P1, C5).
- The whole hook line is readable on frame 0. Words that build on the voice start from a complete line.
- An ordinary-looking subject (a form, an invoice) opens tight on its most visual moment.
- A brand intro, if any, is 2-3 s at most (P1). Inside the safe area.

## Outline: how-to Short (fill in, 45 s)

| Slot | Time | Job | Fill in |
|---|---|---|---|
| 1 Hook | 0-4 s | The hook line plays over the payoff footage from frame 0, camera tight on the action, gliding out | what the footage proves, in new words (W4) |
| 2 Context | 4-8 s | Who uses the item and why, taken from the brand's own launch post for it (H4); cut anything the item does not do | one line from the source |
| 3 Shortcut | 8-11 s | How fast the viewer gets it, said to the viewer, new words every Short; the shot stays on the product, no cut to the tool | one line |
| 4 Steps | 11-38 s | One sentence per step, one framing per step, each step's action lands on its word | 4-6 steps, one plain line each |
| 5 Close | 38-45 s | The benefit or ownership line, then the end card: mark, the item named by its UI type (W5), the install command from public docs | close line + end card |

- A hook with three sentences gets three footage pieces, one per sentence, each voice segment anchored to its own.
- An agent or build run is one fast-forward with a plain speed marker that shows no duration, slowing to 1x
  on the moment the line names and holding on the result. Cut idle stretches instead of speeding them.
- Footage at most 1.5x otherwise. Never speed up voice or cursor to make a line fit (V7).
- Optional: end on a frame that matches the hook frame so the loop reads as one (untested, see report).

## Outline: list Short (fill in, 40-45 s)

| Slot | Time | Job | Fill in |
|---|---|---|---|
| 1 Title card | 0-3 s | The list promise, readable on frame 0, with a command bar or the item count | "N <things> for <job>" as plain words |
| 2 Items | 3-38 s | One floating card per item; the card's real UI is driven by real captured pointer steps; item name and one plain line build on the voice | N x 6-8 s |
| 3 Close | 38-45 s | All items gathered (a fanned deck works), the source named once | close line |

- Every move is anchored to a voice word, so a script change fails the build instead of floating.
- Captured steps are scrubbed by keys, the cursor is mapped by pointer travel and never teleports.
- No stage pages with loose oversized cards: a page built for the video keeps the product's own shell (L2).

## Rules that bind it

- Pace: M1 (one move per fragment, result within 1 s), M2 (hold to read), M7, M11 (every phrase has an action).
- Camera: C1 (flat screen, light push-ins, one framing per step; no 3D swing per cut), C5 (zoom 2-3x on the
  part being talked about, move every 2-4 s).
- Words: W1, W2, W3, W4, W5, W7, H4, H5 (never narrate or caption the demo data: names, numbers, rows).
- Voice: V1, V2, V3, V4, V5, V7, V8 (no dead air over 1 s).
- Strategy: P1-P5. Captions: K1. Sound: S1, S2, S3, S5. Look: L1-L6 (L4: text size and safe zone).
- Sync and frames: B6 (3 or fewer full-frame hits), B7 (change within 0.5 s of its word), H3, R6.

## Camera

Flat screen on the brand's surround, one framing per spoken step with a slow push-in; cuts inside a step keep
the framing. A wide table shows its action columns, not its whole width. A control at the very bottom of a
window gets lifted in the frame so it clears the caption. Never let the crop show what sits beside the app.

## Sound

Voice leads; the bed sits well under it. A click or drop only where the line names that action, counted
against the S1 budget. No stock or cartoon sounds (S2). Pin by peak (S5). Levels per `references/sound.md`.

## Captions (K1)

Big heavy sans, about 104-128 px on 1080 wide, one line or two balanced lines, centred, at the emptiest height
of the frame (usually about 80% down; mid-frame or top when the bottom is busy), one key word marked by a
tonal step or the caption accent the brand file names (L5). Word-timed from the voice alignment (`references/captions.md`). No em dashes (W7).

## Script

Hook, context, shortcut, steps, close. Every line must match the rehearsal footage; re-check each against the
take before the paid voice call (H2). One paid call for the whole script, warm (V2), Whisper-checked (V3).
Upload copy goes in chat, not a document: a title, a 2-3 line description, the link with the tracking tags the
user's profile asks for.

## Templates and cards

- `templates/list-short` (list Short; its voice clock and capture scrub also serve a how-to Short).
- `templates/layer-explainer` (a layered-panel look, when the Short teaches one UI idea).
- Cards: `shorts-caption-empty-spot`, `spoken-word-highlight`, `voice-word-build`, `fanned-deck`,
  `sharpen-words`, `follow-cam`.

## Pre-handover checklist

- [ ] The pitch test is answered in the plan, with the channel checked for repeats.
- [ ] Frame 0 still at phone size: one large subject, whole hook readable, inside the safe area.
- [ ] No line or caption names demo data (H5); brand lines are verbatim (H4); no em dashes (W7).
- [ ] Every step's action lands on its word; no still frame under the voice; no gap over about 1.5 s.
- [ ] Captions at the emptiest height on every beat, key word marked, never over the named UI.
- [ ] Every crop edge lands in a clean gap: no sliced text, buttons or toasts at an edge.
- [ ] Sound count within S1; every sound pinned by peak.
- [ ] Stills via `scripts/stills.py` (contact sheet + zoom crops), not a render.
- [ ] Clean-context review per `references/qa.md` (every Short is over 15 s); each finding checked (R5).
- [ ] Studio preview handed over; no render unless asked this turn (H1, R1).
