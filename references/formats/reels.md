# Format: Loop reels and beat-cut reels

A vertical music-led reel where every scene length is counted in beats. Two proven shapes:
- **Morph flow**: one shape that keeps morphing. Every scene opens from a small dot at the centre and closes
  back into it: dot to panel, panel to circle, circle to dot, dot to card. Words sharpen in, prompts type,
  numbers count. One short voice line per scene is optional.
- **Card swing**: each feature is a tall card held at a slight 3D tilt that drifts; the change between
  features is the card swinging away on its vertical axis while the next swings in. Closes on a field of the
  reel's own screens as tilted cards in depth, the camera pushing through, the install command in front.

| Spec | Value |
|---|---|
| Size, fps | 1080x1920, 30 fps |
| Length | the sum of the scene beats; about 24-36 s at 120-125 BPM (60-75 beats) |
| Engine | Remotion |
| Clock | `beat(k) = round(k * 60 / BPM * fps)`; beat 0 is a strong kick in the bed, and the bed starts there |

## Clock first (B1)

1. Analyse the bed once (`scripts/` beat grid): BPM, phase, bars, kick drops and returns. Pick a strong kick
   as beat 0; trim the bed to start on it so beat k lands on frame `beat(k)`.
2. Write every scene as a whole number of beats; every move starts on a beat and lasts a whole or half beat.
3. With voice: each scene's length is its line's length rounded up to whole beats; the line starts on the
   scene's first beat and the music ducks under it.
4. Give the bed's own events the big scene openings: a scene opens on a kick's return after a drop.
5. Check every cut against the nearest onset; move any cut more than 1 frame off (B1).

## Outline: morph flow (fill in, about 75 beats)

| Slot | Beats | Job | Fill in |
|---|---|---|---|
| 1 Open | 12 | Mark grows into a panel with the logo; the panel becomes a circle while the brand's line sharpens in, then a dot | brand line (verbatim, H4) |
| 2 Ask | 11 | The dot opens into an app; a prompt types, is sent, tool steps land one per beat, the result shows | prompt, result |
| 3 Count | 10 | The dot floods the frame; a real catalogue count rolls in, landing on the kick's return | rounded count (W3) |
| 4 Features | 10 | A drifting wall of the product's real thumbnails; one feature line per two beats; the wall closes to a dot | 4-5 feature lines |
| 5 Proof | 13 | One visual fact (dots gathering, a time line) with the line that states it | one fact line |
| 6 Live take | 10 | The dot opens into a live take of the real UI; the crop eases from the whole block onto one control | take, crop keys |
| 7 Close | 9 | The connect line, then the opening mirrored back into the mark | close line |

## Outline: card swing (fill in, about 50 beats)

| Slot | Beats | Job | Fill in |
|---|---|---|---|
| 1 Title | 6 | Title slides in sideways at second 0 riding on the first card; the first card shows the whole UI | UI type title (W5) |
| 2 Features | 4 x 6-9 | One feature per card: a label and one plain line sharpen in after the card lands; real clicks inside the shot | label + line per card |
| 3 Install | 7 | The reel's own screens as tilted cards in depth, camera pushing through, the install command in front | command from docs |
| 4 Slate | 6 | The name slides in sideways and settles | item named by UI type |

- Swing: the card, its label and its line turn as one panel about the card's centre line; the outgoing card
  leaves over H frames before the beat and the next arrives over H after (H = about 7 frames at 30 fps).
- A line starts once its card has landed, so it never shares the frame with the outgoing title.
- Crops: each take crop puts a source point on the card centre; edges land in clean gaps (H7).

## Outline: short reel (fill in, 8-15 s, about 16-30 beats at 120 BPM)

| Slot | Beats | Job | Fill in |
|---|---|---|---|
| 1 Open | 4-6 | The product on frame 0, readable, composed (no empty stage) | UI type title (W5) or none |
| 2 Moment one | 6-10 | One real interaction, held to read (M2) | take, crop keys |
| 3 Moment two | 6-10 | A second, different interaction or the result | take, crop keys |
| 4 Mark | 4-6 | End on the mark, settled | mark |

- One transition language (M7); no install scene at this length.

## No bed yet

Build on a nominal BPM clock (for example 120 BPM at 30 fps: one beat = 15 frames) with every cut written as a
beat number. When the bed arrives, refit with `scripts/beat_grid.py` and change only the BPM and the bed offset.
The onset check (B1) waits for the bed: never call cuts on the beat before it.

## Rules that bind it

- Beat: B1, B4 (a licensed bed, never spliced or re-cut to fit), M9 (every movement on the beat; typing as a
  burst on each kick then steady letters that never stop before the next kick).
- Pace and motion: M2 (a screen needs at least 3 beats to be read), M7 (one signature transition), M11.
- Camera: C2 (3D swing only on the beat and as one panel), C4 (logos stay flat).
- Words: W1, W3, W5, W7, H4 (all copy verbatim from the brand's own pages), H5.
- Look and truth: H3, H7, L1-L6, R6 (seeded, deterministic frames). Sound: S1, S2, S3, S5. Reference: P5.
- B6: whole-frame scale or shake on a hit 3 times or fewer; other accents move elements only.

## Camera

Morph flow: no camera; the window itself is the camera (its size, radius and centre animate, with an expo-like
in-out ease: leaves fast, settles soft). Under about 150 px the window becomes the ink dot. Card swing: the card
holds a slight tilt that drifts; 3D motion only on the swing (C2). Content leaves half a beat before a window
closes, so a shrinking window never crops a number.

## Sound

Music leads. Clicks only on the take's own real clicks, mapped through each shot's playback rate to reel frames,
pinned by peak (S5). Few hits, on the big scene openings (S1). If no sound set fits the brand, ship with no
effects rather than synth or stock tones (S2, S3).

## Captions

None as subtitles. On-screen words are the scene's own type (titles, labels, lines) that sharpen in: each word
rises a little from a blur and passes through a faint grey before full ink, one word per sixteenth note. Every
word is on screen from frame 0 of its scene in some state (H3); never start text at opacity 0.

## Templates and cards

- `templates/live-grid-reel` (both shapes: the morph flow and the card swing compositions).
- Cards: `morph-window-dot`, `sharpen-words`, `slot-counter`, `card-swing-beat`, `depth-cards-push`,
  `screen-wall-collapse` (as the wall), `wander-drift`.

## Pre-handover checklist

- [ ] Every scene is a whole number of beats; every cut within 1 frame of an onset (B1).
- [ ] Titles name the UI type, never the block's own name (W5); brand lines verbatim (H4); no demo data (H5).
- [ ] Each screen holds at least 3 beats; nothing cut on a half beat that the viewer must read (M2).
- [ ] No text starts at opacity 0; a shrinking window never crops live content.
- [ ] Swing joins: outgoing and incoming card checked on both frames of every join.
- [ ] Hits within S1, pinned by peak, none from a stock or synth set.
- [ ] Stills via `scripts/stills.py`; clean-context review per `references/qa.md` (over 15 s).
- [ ] Studio preview handed over; no render unless asked this turn (H1).
