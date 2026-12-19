# Rebuild a reference shot and prove the match

For "make it like this video", "rebuild this shot", "match this reel", "compare it with the original".
First decide which job it is, because they end differently:

| The user wants | Do | Done when |
|---|---|---|
| The style ("like this") | Measure the motion, write it down as in `styles/`, then build with the user's own page, copy and palette (P5) | The motion reads the same; nothing of the reference's content is in it |
| The same shot ("match it", "compare") | This file | The scores and the side-by-side say how close it is, and what still differs is listed (X1) |

An exact rebuild is a technique test. Say so when handing over, and swap in the user's own content before
anything is posted (X6). Asking for a comparison is asking for a render of that shot (H1).

Status: learned on one rebuild, a 94-frame 3D shot at 60 fps (2026-12). It scored 0.914 unblurred against an
estimated ceiling of 0.966: very close, not identical. Self-measured, not yet reviewed by anyone.

## 1. Before building

1. Get the best copy of the reference and read its size, fps, frame count, bitrate and colour tag with `ffprobe`.
2. Extract every frame of the shot as PNG. Number frames from 1 everywhere and convert to Remotion's 0-based
   frame in one function only.
3. Write the event list from the frames: which frame each word, line, label, flash and cut starts and ends on.
4. Say what "same" will mean: the two scores below, the ceiling, and the event frames.

## 2. Solve in this order

Each step hides errors in the next, so do not tune light while the camera is still off.

1. **Camera.** Find a frame where the object lies flat and facing the lens; that frame gives its true proportions.
   Match every other frame to it (a homography per frame), then fit ONE lens for the whole shot and a pose per
   frame, with a smoothness term. If no lens fits, let the optical centre slide: reframed footage moves it
   (`camera.setViewOffset` in Three.js).
2. **Geometry.** Edges and depths, converted to the object's own units through the solved camera. Check that each
   edge keeps its identity from frame to frame; one row of text misread as an edge shifts everything after it.
3. **The rule behind it.** Plot size, opacity and count against something physical before writing keyframes. In the
   test shot, labels and dots did not fade on a timeline: a label switched on when the gap above it reached
   16 px, and dots stopped below 9 px. One rule replaced dozens of keyframes and fixed the frames between (X4).
   Measure each move with `scripts/trace_move.py` (track, then ease) instead of guessing its curve.
4. **Light and colour.** Fit the colour response on a flat frame first (least squares), then glows, then flashes.
5. **Type.** Identify the font, then fit size, weight, letter spacing and centre against crops of the reference.
   Text in a page capture can drift a few pixels along a line even when the layout is right.

Keep overlays (labels, lines, captions) in SVG or HTML, placed with the same projection function the 3D scene
uses. They stay sharp and stay attached.

## 3. Score it

```bash
python3 scripts/match_score.py --ref ref/ --mine out/shot.mp4 --crop W:H:X:Y --ceiling 4050k \
  --region caption=490:85:300:315 --sheet worst.png --side-by-side out/side-by-side.mp4
```

- Score the delivered video file, not the PNG frames, and every frame, not a sample (X2).
- Read both SSIM numbers. The blurred one is closer to what the eye sees at speed; the unblurred one shows missing
  fine detail. In the test shot the blurred score looked finished while the fine detail was not.
- `--ceiling` takes the reference's own bitrate. The gap to the ceiling is your error; the rest is mostly its
  compression. It depends on guessed encoder steps, so small differences in it mean nothing.
- `--region` checks that events land on the same frame. Wanted: shift +0 for each.
- Look at `worst.png` after each pass and fix the region with the most loss. Then zoom in by eye on the crops:
  a score does not tell you a label is missing.
- A number you fitted is not a test. Fit on some frames and check on others, or report it as "after fitting" (X3).

## 4. When to stop

Stop when what is left sits below what the reference's compression kept: hairlines 1-2 px apart, grid lines inside
compression blocks, noise. That detail cannot be read back, so a closer match there is a guess (X5). Also stop
when a change improves one frame and worsens its neighbours.

## 5. Hand over

The side-by-side first, then: is it identical, yes or no; both scores next to the ceiling; which events match;
what still differs, largest first; what was edited in the capture; what was not checked.

## Traps

- **Colours 1-2 levels off in the MP4.** Often the decoder: ffmpeg's default scaler rounds. Decode with
  `accurate_rnd+full_chroma_int+bicubic` (the script does) before correcting the scene.
- **Fading what should switch.** A label easing in over 4 frames next to one that pops reads as a different video.
- **A correction script that adds to its own last output.** Run twice, it doubles the fix. Start from the raw
  measurement every time.
- **Warping a capture where there is nothing to measure.** A straight rule has no detail along its length; moving it
  by a guessed offset makes it wobble. Correct only the direction the patch can measure.
- **Hand-fixing one frame.** It became the worst frame of the shot. Fix the rule that produced it.
- **Stale video files.** After the last code change, render again and rebuild the comparison before scoring.
