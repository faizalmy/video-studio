# Format: object explainer

A vertical narrated Short that explains one idea by turning every sentence into a thing you can look at. No
presenter, no stock footage. One dark stage, one main object at a time, and each object becomes the next one.

This file is the structure: script, shots, plan. The motion is in `references/styles/object-handoff.md`.

## Where this comes from

Five Shorts by one creator, taken apart on 16 Dec 2026 with `scripts/study_video.py` and frame-by-frame sheets.
One creator and five videos: this describes a maker's habits, not proof of what works. Views on that date run from
780 to 61,573 inside the same format, so **the format alone does not explain reach**.

| Video | Length | Words | Words/min | Sentences | Views |
|---|---|---|---|---|---|
| [What actually is GitHub?](https://www.youtube.com/shorts/BldKUI-ptL0) | 54.6 s | 205 | 228 | 18 | 3,064 |
| [Why Meta's AI Chief Ranked This Proof...](https://www.youtube.com/shorts/fI0nIOonwMw) | 51.4 s | 179 | 210 | 14 | 2,585 |
| [The Riemann Proof No Human Can Read](https://www.youtube.com/shorts/2F3LhYv3_CQ) | 72.4 s | 250 | 210 | 23 | 1,524 |
| [20 AI Agents... Bed Wars](https://www.youtube.com/shorts/joROlSOChmY) | 57.8 s | 197 | 208 | 17 | 780 |
| [50 AI Agents... Civilization](https://www.youtube.com/shorts/0AvmwiFqKFo) | 64.9 s | 226 | 212 | 19 | 61,573 |

The first three build every picture. The last two put captured game footage in a soft-edged band and draw on top of
it. The script and captions are the same in both families.

## Spec

| What | Reference | Ours |
|---|---|---|
| Frame | 1080 x 1920, 60 fps | same size; 60 fps only for this format, its moves last 4 to 12 frames |
| Length | 51 to 72 s, 179 to 250 words | 40 to 45 s, about 100 to 110 words (V7), or longer if the user asks. Built once with a voice: 108 words, 42 s, 4 s of it added pauses |
| Sentences | 11 to 13 words on average, 3 to 23 | same |
| Pause between sentences | 0.1 to 0.4 s | same (V8) |
| Loudness | -14 LUFS (one of five measured) | `sound.md` decides |
| Effects | none found (one of five checked) | about 8 per 30 s at most (S1), none is fine under a voice |

## Script: six slots

| Slot | Share of the video | Job | Test |
|---|---|---|---|
| 1 Hook | first 4 to 7 s | One claim with a pull in it (forms below) | someone outside the field repeats it back |
| 2 What it is | 1 to 3 sentences | Plain definition or the rules of the game, "X is a ...", "In X, your ... is ..." | a 12-year-old follows |
| 3 Steps | about a third | The story in order, or the mechanism, one fact per sentence | each sentence needs the one before it |
| 4 Turn | between about 45% and 65% | The question the steps have raised, or the moment it flips. Often the shortest line in the script | 3 to 7 words |
| 5 Meaning | about a quarter | The answer, then what it changes for the viewer | no new names after this point |
| 6 Close | last 3 to 6 s | One next step, or one line that sums up the whole thing. Never both | it points back at the hook |

Turns in the five: "So how do you keep it safe?" (49%), "So how do we know it's right?" (47%), "That's the
terrifying part." (65%). The two game stories turn on an event instead.

Closes: three end on an ask (follow, or send and comment), two on a summing-up line with no ask at all.

### Hook forms seen

| Form | Shape | Needs |
|---|---|---|
| Plain question everyone avoids | What actually is X, and why does everyone doing Y mention it? | a word the viewer hears weekly |
| Number against a person | X is N long, and no human can do it | a true number that can be shown as a size |
| Odd comparison from a named source | A says B makes C look small | a real quote with a link |
| Experiment with a twist | We put A against B, and the weaker one won | a published result |

The first caption group has to carry the hook alone, because it is all that frame 0 shows: two lines of about 15
characters at K1 size (800 px is the width inside the safe area), such as "Broken QR codes / still scan. Why?".

Write our own sentence. The shape can be reused, the line cannot (P5).

### Line rules

- One fact per sentence. If a sentence needs two pictures, it is two sentences.
- Link with But, So, Then, Yet. Never "also" or "and another thing". "And" may join two short sentences that belong together (W8).
- Concrete nouns over ideas: "a stack of paper about 11 stories tall", not "a very long document".
- Every number has a source on screen or in the plan (H4), in small type next to the number.

## Shots: one sentence, one object

Plan about one main object per sentence, so a new thing arrives every 3 s or so, with a smaller change (a word, a
count, a highlight) about once a second. Pick the object from what the sentence is made of:

| The sentence has | Show | Motion |
|---|---|---|
| a page, app or file | the real thing as a flat sheet in space | tilt it, stack it, open it |
| a big number | the number as a physical size, with a live count beside it | grow it next to something the viewer knows |
| a share of people | every one of them as a mark, with one lit | start on the one, pull back to all |
| steps in order | points joined on a line | build left to right, one per step |
| years, or before and after | one baseline that stays for the whole video | the year rolls, old things stay where they were |
| a quote | the source itself, the line marked | move in until the line fills the width |
| two things compared | both at the same scale, in one frame | the small one arrives second |
| a danger or a loss | the object breaking, losing its light | let it go dark and stay dark for a beat |
| a command or a click | the real control, close up | type it or press it, then show the effect |

A field of marks is a claim. One mark per real thing, or only a share ("30% of them go dark") with the true share lit.
Never print a count next to marks that do not add up to it.

Every beat that says something new shows something new. When a line has no picture of its own, act out its verb on the
object already there: "spare" adds copies, "lost" darkens some, "still reads" lights them again.

Then plan the joins. Write down what carries over from each shot to the next: **the same object, the same line, or
the same place**. If nothing carries over, that join is a cut, and a cut needs a reason.

The last shot gathers the main objects of the video in one frame, or shows the action the close asks for.

## Plan sheet (fill in before any code)

```
Idea in one sentence:
Who already cares, and why today:
Hook form + line:
Source for every number and quote:

| # | Line | s | Object | What it does | What else is alive (2 or more) | Carries over to next | Key word |
|---|------|---|--------|--------------|--------------------------------|----------------------|----------|
| 1 |      |   |        |              |                                |                      |          |

Accent means:           (one thing only, e.g. "the live path")
Other colours, one meaning each:   (red = lost, ...)
Real, warm object in the film:
Objects in the last frame:
What I cannot show honestly, and what I use instead:
```

Read only the Object column. If it does not tell the story on its own, fix the plan before building.

## Worked example (an unrelated topic, planned from this file)

Idea: a QR code stores spare data, so a damaged one still scans. Accent means: readable data. Source for every claim:
the maker's pages on [error correction](https://www.qrcode.com/en/about/error_correction.html) and
[what a QR code is](https://www.qrcode.com/en/about/).

| # | Slot | Line | Object | What it does | Carries over |
|---|---|---|---|---|---|
| 1 | Hook | Broken QR codes still scan. Why? | a real code, flat and large | a hole opens in it | the code |
| 2 | What it is | A QR code is text, drawn as small squares. | the same code | the text unrolls out of its squares | the squares |
| 3 | Steps | Three big squares tell the phone where the corners are. | the three squares | they lift one by one, the rest dims | the code |
| 4 | Steps | The small ones are the data, eight at a time. | one group of eight | it lifts off and becomes a bar | the bar |
| 5 | Steps | But the code carries spare data too. | the bar | copies slide out beside it | the bars |
| 6 | Turn | So what if part goes missing? | a field of bars | pull back; some go dark | the field |
| 7 | Meaning | Up to about 30% can be lost, at the highest setting. | the same field | count to 30%, that share is dark | the dark bars |
| 8 | Meaning | The phone works out the missing part from the rest. | the same field | dark bars light again, row by row | the lit field |
| 9 | Close | So next time one looks ruined, scan it anyway. | the first code, hole and all | the field folds back into it, a phone frame lands | the hook |

Lines 1, 5, 7 and 8 were built as the test. The code in it was read with a real scanner, hole included: show a true thing
whenever the subject allows it.

## Our rules still win

| Reference | Ours |
|---|---|
| 208 to 228 words a minute | V7: about 155. Cut words, do not speed up the voice |
| The hook builds word by word from an empty caption | Frame 0 shows the whole hook title line (`shorts.md`), then captions build |
| Captions about 74 px in the top quarter | K1 size, 104 to 128 px. Top placement is fine here: the object needs the middle, and the space under it is covered by the app's own buttons |
| Accent glow on the live object | Allowed here, on live things only (`object-handoff.md`, Light; exception in L5) |
| Strangers' photos and real people's portraits | Only with the right to use them. Otherwise drawn marks, initials or the source's own page |
| 60 fps | 60 for this format, 30 elsewhere |

## Checklist

- [ ] `scripts/study_video.py` run on our own render: longest still under 1 s, 67% or more of the frames moving.
- [ ] The same script run on the reference and on our render, `richness` lines side by side. Less than half of the reference
      on picture changing, fast motion or hues means it will look poorer, however good the pace is.
- [ ] A reviewer with no context gets both as unnamed stills and is asked which is richer and why. Fix what they name.
- [ ] Each colour means one thing in every shot, captions included.
- [ ] The Object column tells the story with the sound off.
- [ ] Frame 0 already shows the first object, large, with the hook readable (P1).
- [ ] Every join says what carries over.
- [ ] Nothing holds fully still for more than about 1 s (longest in the five: 0.45 to 0.98 s).
- [ ] One accent, one meaning, from the first shot to the last.
- [ ] Every number and quote has its source.
- [ ] The turn is the shortest line around it, and the picture changes on it.
- [ ] The last frame gathers the video or shows the ask.
