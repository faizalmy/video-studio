# Format: Narrated guides and long videos

A calm, narrated video that teaches the UI and UX of a topic: layout, controls, states and what the user does.
It is a guide, not a promo: long holds to read the screen, no beat-grid cuts, no sales lines (M4).

| Spec | Value |
|---|---|
| Size, fps | 3840x2160, 30 fps (layered explainer); screen takes at the user's capture size if they record |
| Length | about 6-10 min for a long guide in a UI niche; a 2-3 min draft is too short |
| Engine | Remotion with captured UI layers (no screen recording); screen takes plus an NLE only if the user records |
| Voice | voice first: each beat generated warm (V2), then the picture is built on its word times |

## Before the draft (P4)

1. Find 10-12 real successful videos of the same kind (topic, tools, format). Keep long ones with strong views
   per day over the last few months; an older classic counts when nothing recent covers the topic.
2. Read at least two complete transcripts, closest in topic and length first.
3. Map each reference's sections: what each does, at what time, its length and word count.
4. Write every beat on one mapped move, in your own words; the facts come from the source and the docs. Never
   copy a reference's sentences (P5). List the references in the script header so each line's shape is traceable.

## Outline (fill in, 6-10 min)

| Slot | By | Job | Fill in |
|---|---|---|---|
| 0 Opener | 0:05 | The brand's opener from the brand file, if it has one | verbatim (H4) |
| 1 Pain, then the turn | 0:45 | The problem in the viewer's terms, what the old fix costs them, then one line that turns to the answer | 2-4 sentences |
| 2 Result first | 1:30 | A fast tour of the finished thing working, one feature per phrase, before any file or prompt | 4-6 phrases |
| 3 How it is built | 3:00 | The parts in plain words, then one concrete detail shown closely; not every file | parts + 1 detail |
| 4 Skip out loud | | Name what you leave out and go to the part that matters | one line |
| 5 Per-topic beats | 3:00-8:00 | One UI idea per beat: show it, name the layout, controls and states, the user's action. If the brand has free and paid items, the free one first, then the paid one for the same stage, mixed through | 6-12 beats |
| 6 One live change | | Change one thing and the screen changes: change, save, see it (with an agent: the prompt, its diff, the result) | one change |
| 7 Proof and limits | | Back the main claim with a real number from the source; say plainly what it does not do and what to use instead | number + limit |
| 8 Question | | One question the viewer can answer in a comment; the only call for comments | one question |
| 9 Close | end | The brand's close from the brand file; the source named here and in the opener only | verbatim |

## One beat (the script record)

Each beat has `title`, `screen` (one line per phrase: the action and the word it lands on), `say` (plain
statements, one fact per sentence) and `verify` (what the rehearsal has not proven yet). A claim with no source
is cut or moved to `verify`. Every command shown comes from a public docs page, and that page is shown (W6).

## Rules that bind it

- Pace: M2, M4 (calm holds, no beat-grid cuts, no sales lines), M7, M11 (every phrase has a visible action).
- Voice: V1 (regenerate a whole beat, never splice), V2, V3, V4, V5, V6 (a regenerated beat keeps its length),
  V7 (about 155 wpm, never sped), V8 (no dead air over about 1 s).
- Words: W1, W2 (no "this time", "last video"), W3 (rounded counts), W6, W7, H4, H5 (layout, controls and states,
  never the demo data).
- Look and truth: H3, H7 (callouts measured on the layer image, not guessed), L2-L6. References: P4, P5.
- Sync: B7 (an on-screen change within about 0.5 s of its word).
- Process: R1, R2, R4, R5.

## Camera (layered explainer)

One panel on a toned canvas whose content changes in place; the camera never stops (a slow drift of a few px,
about 1% scale, under 1 degree of tilt). Framing rects near 16:9 that keep the neighbouring columns in; a crop
that ends mid-table ends on a row line; the opening frame shows the panel's corner whole. Focus blurs and dims
everything except the named part. Push onto the named part of a full page: a whole page at 0.9 fill is unreadable.

## Motion vocabulary

- Change cells one by one (the old cell travels and fades, the new one arrives with a short blur), never a
  whole-table crossfade. A row that opens pushes the rows below it down.
- Popups rise out of the panel where they were captured and blur in; a control lifts toward the camera on its
  word. Section cards: a large tonal numeral and a one-line title typed word by word; the panel bleeds up into
  the next shot so there is no cut.
- Every move anchored to a voice word; an anchor phrase missing from the voice fails the build.

## Sound

Voice leads. A quiet bed, if any, well under it. Few effects (S1), none stock (S2). No beat-grid cutting (M4).

## Captions

Subtitles come from the script text, not the voice spellings. No burned-in captions unless the user asks;
on-screen words are section cards and callouts.

## Templates and cards

- `templates/layer-explainer` (canvas, panel, camera keys, focus, cell morph, row push, pop, lift, section cards).
- Cards: `layer-panel-in-place`, `spoken-word-highlight`, `title-demote`, `caret-follow-bigtype`, `wander-drift`.

## Pre-handover checklist

- [ ] References found and mapped before the draft; each beat names its move (P4).
- [ ] Every claim has a source (code, docs page, or dated rehearsal measurement); unproven lines in `verify`.
- [ ] No demo data narrated (H5); brand opener and close verbatim (H4); no em dashes (W7).
- [ ] Every phrase has a visible action; no change lands more than 0.5 s off its word.
- [ ] Callouts on the named thing, measured on the layer image; no content cut by frame, card or clip.
- [ ] No doubled or ghosted layers; card height matches the table.
- [ ] Script locked with the user before any paid voice call (H2).
- [ ] Stills via `scripts/stills.py`; clean-context review per `references/qa.md`; each finding checked (R5).
- [ ] Studio preview handed over; no render unless asked this turn (H1).
