# Study a video: learn a format from someone else's work

For "learn how this is made", "what is their format", "make it reusable". To rebuild one exact shot instead, use
`reference-match.md`. The result is a format file (structure) and a style file (motion) that work for a new topic.

## Steps

1. **Get more than one video.** One video shows one video. Take at least 3, better 5, by the same maker, and mix
   their best and worst by views. Download for study only, into a temporary folder, never into the project.
2. **Run the script on each**: `scripts/study_video.py VIDEO --out DIR`. It writes contact sheets, the transcript
   with times, counts for pace, pauses and motion, and a `richness` line: how much moves, how fast, how colourful.
   Then go down the checklist below, and measure each move worth copying with `scripts/trace_move.py`.
3. **Read every sheet** at 2 pictures a second, then step frame by frame through the joins. The joins hold the style.
4. **Split what you see in three**: the same in all of them (the format), the same in some (a family), only in one
   (that video). Only the first goes in as a rule.
5. **Write it as choices, not as their video.** "A share of people: every one as a mark, one lit" is reusable.
   "53,000 green dashes" is theirs (P5).
6. **Check against our ledger** and list every clash in the file, with who wins.
7. **Rebuild 5 to 10 seconds of it** (`reference-match.md`) and correct the files. Values read off the sheets were
   wrong four times in one study: the count-up speed, the pull-back curve, how a caption line grows, and how long a
   part takes to lift off. Reading shows what happens. Only rebuilding shows how fast.
8. **Find the few rules under the many values.** Fit one lens and one set of speed curves to everything first. If a
   grid or a row will not fit, let it lean before calling it random.
9. **Test on an unrelated topic.** Plan a whole video from the files alone, then build 5 to 8 seconds of it with the
   kit, in another palette and typeface. Each time you have to guess, the file has a hole. Fix the file, not the plan.
   Then run step 2 on your own render and compare the numbers.
10. **Have it judged blind.** Put contact sheets of the reference and of your render side by side with no names on
    them, and give them to a clean-context reviewer (`qa.md`): which is stronger in each area (colour, light, motion,
    captions, depth, pace) and every fault it sees. Check each fault at full size before fixing it. The first blind
    round named ten faults after every frame check had passed.

## What to pull out: the checklist

Go down the whole list for every study, and write "not seen" rather than skip a line. Copying only timing and camera
gave a film with the right pace and a dull look (see Traps).

| Trait | How to get it |
|---|---|
| How it was made | Before measuring, read the maker's caption, pinned comment, replies, site and other posts. Note what they say about their tools, then measure anyway. |
| The copy you study | The best copy there is (`yt-dlp`, highest size and frame rate), never a screen recording or a phone re-encode. `ffprobe` for size, fps and frame count. |
| Words | Transcript with word times (`study_video.py`): words per minute, sentence lengths, how long the hook is, the last line. Then a table: each line, and what is on screen while it is said. |
| Shots and joins | The script's possible cuts, then every join stepped frame by frame. Name what carries each join: the same object, a match cut, a whip, or a plain cut. |
| Captions and type | Across all the videos: the rows used (y range), size, words per group, how a word arrives (in frames), how the key word is marked, the font from zoomed crops. |
| Layout | Where the subject sits, what stays in the same place in every video, the margins. |
| Colour and light | The `richness` line (strong-colour share, bright share, hues at once), exact colours as medians of flat patches, glow size, and the colour logic in one sentence (`visual-traits.md`). For a pulse or flicker, read the brightness at the same points in every frame. |
| Camera | One lens for the whole film: a homography from a flat thing seen face on, vanishing points of floors and grids, then a pose per frame (`reference-match.md`). |
| Moves and their speed | `trace_move.py track` on each thing that moves, `trace_move.py ease` on the track: curve, start frame, length (timing from position, not size). For a count-up, read the number every few frames and fit those values. |
| The rule under the moves | Plot size, opacity or count against something physical (a gap, a distance) before writing keyframes. One rule often replaces dozens of them. |
| How much moves | The `richness` line again: how much of the picture moves at once, how fast, how many things. Run it on your render too. |
| Layers over time | Sample the same line in every frame (along the solved surface when the camera moves) and stack the lines side by side as one image. Each layer or edge becomes a track: where it sits in every frame, and when it starts to move. |
| Sound | The next section: the bed and its sections, the tempo, the bed level under the voice, every effect with its time and tone, sync tested against chance. |
| The end | The last frame, the closing line, and whether it loops back to the first frame. |

`trace_move.py` follows a thing that moves and grows or shrinks. It loses one that turns, blurs hard or changes look:
read its match column, then cut a new box from a later frame. Its first real use re-measured a hand-made track to
within 0.7 px and named the same curves.

## Studying the sound

1. Work on the original stereo audio. The speech step's mono 16 kHz copy hides everything above 8 kHz and reads 3 dB too quiet.
2. Split voice, drums, bass and the rest with a local separator such as `demucs` (free, offline once its model is there).
3. Draw each part as a spectrogram. Layers that come and go are plain to see. Write down the second each one starts and stops.
4. Find the beat from the kick (40 to 80 Hz), fit one tempo to all of them, and check the worst miss stays under 10 ms.
5. Measure how far the bed sits under the voice. On the full mix, per section, compare a high level (80th percentile of
   20 ms windows: the voice) with a low one (3rd percentile: the gaps, which are bed only). Put the bed's sections (when
   each layer comes and goes) next to the picture's turning points.
6. List every hit in the non-voice stems that is not a music note: its time, length and tone (a low thud, a mid click,
   a high tick, by its loudest band).
7. **Prove effects exist before copying them.** Look at the pauses between words, then at left minus right (it cancels a centred
   voice). Drop what is a music note or a consonant, and test the rest against picture changes and against chance.
   "No effects" is a finding too.

## Studying looks across many makers

For "find more visual traits" rather than one maker's style. Take 12 to 16 videos from as many makers as you can, one or two
each. Note every trait with how many **makers** show it, not how many clips. Build the ones a line of script would ask for,
on one object that has nothing to do with the sources, and put the rest down as "seen, not built". File: `visual-traits.md`.

## Traps that already cost time

- **Right pace, poor picture.** The first version of the script read the video in grey and only counted changes. A film
  built on those numbers matched the pace and looked dull to the user at once. Study colour, light and what moves in the
  background with the same care as timing, and compare your own render on every line.
- **A list of moves is not a look.** Write down too: stage colour, accent and what it marks, how far light reaches, what
  it lands on, how many layers move, which real materials appear.
- **A cut finder is not proof.** A fast camera move looks like a cut, and a cut between two dark shots looks like
  nothing: the script's first version missed one of two real cuts. Step through every candidate by eye, and read
  the sheets for the rest.
- **Compare with chance.** "36 of 55 picture changes have a sound within 2 frames" sounds like sync. Speech has so
  many onsets that 43 would match at random. Work out the random score before writing a rule.
- **Whisper invents text** over music and silence at the end. The script drops sentences faster than 8 words a second
  and prints them. Read the last line of every transcript anyway.
- **Averages from a mask leak.** A bright scene behind the caption counts as caption. Use medians and say so.
- **Views are not a grade for the format.** The same format got 780 and 61,573 views on one channel. Write views down
  with their date, and do not explain them.

## What the files must say

Date, links, how many videos, how many makers, what was measured and what was judged by eye, and what has not been
tried in a finished video yet.
