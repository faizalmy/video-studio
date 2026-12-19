# QA: check with stills, then a clean-context review

Never hand a cut to the user as its first check. Look at frames yourself, fix, then (for anything over
15 s) have a reviewer with no context look again. Stills only: no video render (H1).

## 1. Self-check with stills

`scripts/stills.py` wraps the steps below. Without it, run them by hand.

**Contact sheet, every Nth frame.** One sheet of the whole cut: every 1 s for a Short, every ~0.7 s for a
promo or brand film.

```bash
# frames every 30 (1 s at 30 fps), quarter size
npx remotion render <entry> <CompId> <scratch>/sheet --frames=0,30,60,90,... --image-format=png --scale=0.25
# tile them, 6 across, frame number burned in
ffmpeg -pattern_type glob -i '<scratch>/sheet/*.png' \
  -vf "drawtext=text='%{n}':x=8:y=8:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6,tile=6x<rows>" \
  -frames:v 1 <scratch>/sheet.jpg
```
(`<rows>` = frame count / 6, rounded up. The burned number is the image index; multiply by N for the frame.)

**Denser around joins and sync frames.** Every 4-8 frames across each cut (from 10 frames before to 10
after), each beat hit, each word a change is pinned to, and the first and last 15 frames of the film. Joins
are where ghosting, flashes, hard panel edges and dropped holds hide.

**Zoom crops.** At full scale, crop the places that fail at thumbnail size:
- every centred thing (mark in frame, number in circle, label in pill): crop tight, check both axes;
- every edge near a crop, mask, clip-path or frame border, at the most extreme frame of the move;
- body text in 3D or zoomed shots: are glyph edges sharp, or pixel blocks?
- a phone check: scale a still to 360 px wide; can every line meant to be read still be read?

```bash
npx remotion still <entry> <CompId> <scratch>/f.png --frame=<n>
ffmpeg -i <scratch>/f.png -vf "crop=<w>:<h>:<x>:<y>,scale=iw*2:-1:flags=neighbor" <scratch>/f-crop.png
```

**Render a frame twice and compare** (determinism, and proof an approved composition did not move, H6):

```bash
npx remotion still <entry> <CompId> <scratch>/a.png --frame=<n>
npx remotion still <entry> <CompId> <scratch>/b.png --frame=<n>
cmp <scratch>/a.png <scratch>/b.png && echo identical
# if cmp trips on file metadata, compare pixels instead
ffmpeg -v error -i <scratch>/a.png -f md5 - ; ffmpeg -v error -i <scratch>/b.png -f md5 -
```

Pick frames inside motion, not only holds: a random seed or wall-clock timer shows up mid-move.

**After a retime, two checks that cost seconds** (when motion is functions of the frame):
- Print every story moment with the frames until the next one. A move longer than its gap is cut short; stills rarely show it.
- For the camera and each main object, print the five biggest changes of speed from one frame to the next
  (`|x[f] - 2*x[f-1] + x[f-2]|`). A landing belongs on that list. Anything else in view is a jump: still the frames around it.

**Walk the lists.** Go through `taste.md`, the camera table and holds in `motion.md`, the hard rules in the
ledger, and the defect list below. Name the frames checked for each. Fix, re-still, then hand over.

## 2. Clean-context review (over 15 s, or when asked to "find weak spots")

Spawn a subagent with no history of the build. Give it the paths, not your reasons, expected verdict or
edit history. Paste and fill the `<...>`:

> You are reviewing a <length> s <format> made in Remotion. Project: `<project folder>`, composition
> `<CompId>`, <fps> fps, <width>x<height>. Shot list or story map: `<path>`. Brand rules: `<brand file>`.
> Craft rules: `<skill>/references/taste.md`, `<skill>/references/motion.md`, hard rules in
> `<skill>/references/ledger.md`. Code: `<main file>` and `<scenes folder>`.
> Do not edit any file and do not render a video. Stills only.
>
> 1. Make a contact sheet every <N> frames from 0 to <last> (`npx remotion render ... --frames=... --scale=0.25`,
>    tiled with ffmpeg) and read it. Then still every 4-8 frames around each shot join and each sync
>    frame: <list of join and hit frames>.
> 2. Judge it as a viewer of a premium <format>, against the rules files and the defect list in
>    `<skill>/references/qa.md`.
> 3. Return at most 10 weak spots, most severe first. For each: frame range, what a viewer sees, why it
>    hurts, which rule it breaks (if any), and one concrete fix in terms of the code (shot, constant, file).
> 3b. For anything that explains how a real thing works: list every claim the pictures, labels and numbers make that is
>    wrong or misleading (wrong part named, light going where it cannot go, a size that counts up), and what is right.
> 4. Then a short "don't touch" list: the moments that work best, with frames.
> 5. Say what stills cannot show: motion feel, easing, sound, sync by ear.
>
> Be concrete and blunt. No praise outside the "don't touch" list. Report only what the frames show; if
> an input is missing, say "cannot verify" instead of guessing.

Before relaying anything, check each finding against the frames and the current file (R5). Drop what does
not hold. Reviews have claimed a file was stale while a render was still running.

## What the review covers

Each area, with what to ask. Report by frame.

- **Product goal.** Is it clear what the product is and who it is for? Any claim the product does not make?
- **Feature coverage.** Does every feature the brief names get a clear shot? Does any shot repeat an
  earlier one's information (W1)?
- **Visual direction.** Palette, type, radius, light and density match the brand file; no drift into a
  generic look; nothing the brand file rules out.
- **Moves and cards.** Each card used keeps its core motion and lifeline parameter; no trap the card lists.
- **Shot plan.** Order, durations and holds match the plan; mark holds at least 1 s; bursts end in a still.
- **Data and assets.** Demo data stays background (H5); no private names, keys, internal URLs; real
  captures for real pages (H7); fonts and images fully loaded.
- **Audio and pace** (by the code and the cue sheet, since stills cannot hear): cuts on the grid (B1),
  sounds pinned by peak (S5), hit count (S1), no banned sounds (S2, S3).
- **Visual quality.** Everything in `taste.md` and the list below.

## Defect list (each has happened)

Framing and edges
- Content cut by the frame, a card, a mask or a capture box (heading caps, a tooltip, a table's last row).
- Hard edge of a page or plane visible during a zoom-out or tilt.
- Subject out of frame, or framing with dead empty stage around a small subject.
- Content outside the vertical-video safe zone.

Alignment
- Something meant to be centred is not (logo, number in circle, label in pill), checked by crop.
- Callout, highlight or zoom not on the thing named; cursor off its control, or a cursor with no action.
- Text card misaligned with the panel or grid it labels; card height not matching what it frames.
- Guide lines or measurement ticks crossing a label or number; dimension labels drawn inside the UI.

Layers and joins
- Doubled or ghosted layers at a cut; a flash frame; a one-frame pop of the wrong state.
- Cut-outs with grey slabs, hard-edged shadows, or transparent strips over text.
- A dissolve that runs long enough to read as corruption; a macro crop that half-shows an icon.
- A continuous lead element that stretches, vanishes or re-enters at a cut (M8).

Readability
- Text too small at phone size; text in 3D blurred or pixel-blocked; grain or vignette over words (L3).
- Text that never fully appears because it fades in from opacity 0 (H3).
- Low-contrast text on its surface.

Timing
- A screen gone before it can be read (fewer than 3 beats, M2); no hold after a big move.
- A change landing more than ~0.5 s off its narration word; a cut more than 1 frame off its beat (B1).
- Static frame under narration (M11); full-frame pumping on every beat (shotcraft R4).
- The same transition repeated (M7); a frozen tail at the end.

Never
- A mark over product UI (C4); an invented tagline (H4); demo data used as content (H5).
- A colour outside the brand palette, except inside the real UI.
- An em dash in on-screen text (W7).
