# Beat sync: cuts on the music, moves on the voice

Two timing modes. Pick one per video and say which in the plan.

| Mode | Formats | Spine | Cuts land on |
|---|---|---|---|
| Music-led | promo, reel, brand-film | the bed's beat grid | `beat(n)` / `b(n)` |
| Voice-led | short, guide | the voice's word times | `words(n).at("phrase")` |

Guides never cut on the grid (M4). A voice-led video may still have a bed; it just does not drive the cuts.

## 1. Analyse the bed once (B1)

Run the analysis one time per track and keep the json next to the project. Everything downstream reads it.
`scripts/beat_grid.py` (bed in, json out) does this; the core is:

```python
import numpy as np, librosa
y, sr = librosa.load("bed.wav", sr=22050, mono=True)
env = librosa.onset.onset_strength(y=y, sr=sr)
_, fr = librosa.beat.beat_track(onset_envelope=env, sr=sr, tightness=400)
bt = librosa.frames_to_time(fr, sr=sr)
i = np.arange(len(bt))
T, t0 = np.polyfit(i, bt, 1)               # seconds per beat, time of beat 0
res = bt - (t0 + i * T)
print(f"bpm {60/T:.2f}  t0 {t0:.3f}s  max residual {abs(res).max()*1000:.0f} ms")
```

Why the fit: librosa's own tempo number can be off by a few percent; the beat times themselves are good, and a
straight line through all of them gives the true BPM and phase.

Accept the grid only when:
- **Residual** is small (max under ~15 ms, half a frame at 30 fps). Larger means a missed beat broke the index
  count, a tempo change, or a busy mix. Re-run on the percussive part (`librosa.effects.hpss`) or fit per section.
- **Half or double tempo** is ruled out. Build the 0.5x, 1x and 2x grids and count how many land on real onsets;
  on the right grid the kicks sit on whole beats, not half on and half off. Decide by the count, not by ear.
- **Beat 0** sits on a real attack.

Extend the grid back over a quiet intro and check its onsets still fall on beats or half beats.

What to keep in the json (seconds as floats; round to frames only in the Remotion clock):

```json
{"bpm": 120.0, "t0": 0.512, "beat_s": 0.5, "bars": [0.512, 2.512],
 "hits": [{"t": 16.51, "s": 0.92, "k": "kick"}], "drop": {"t": 32.5, "beat": 64},
 "rms2s": [0.11, 0.12, 0.31], "offset_frames": {"fps": 30, "beat0": 15, "drop": 975}}
```

- **Hits:** band-pass the bed (kick ~40-160 Hz, snare body ~150-500 Hz plus 1-3 kHz) and read the onset strength
  at each whole beat. The strongest few are the candidates for the big moves. A hit list is a pool to pick from,
  not a trigger list: a four-on-the-floor bed has a kick on every beat.
- **Drop:** the biggest RMS step between the 2 s before and the 2 s after, away from the track's edges. Snap it to
  the grid: `drop_beat = round((drop_t - t0) / T)`.
- **Sections:** where the RMS curve rises, breaks and returns. High-energy sections may layer moves; quiet ones
  carry one or two.

## 2. Write every cut as a beat number (B1)

Never a raw frame. Changing the track then means changing two constants.

```ts
export const FPS = 30;
export const BPM = 120;          // from the grid fit
export const BED_AT = 0.512;     // seconds into the track where beat 0 sits; the bed starts here
const BEAT = (60 / BPM) * FPS;   // frames per beat, kept as a float
export const beat = (n: number) => Math.round(n * BEAT);

// scene lengths in beats, placed end to end
const SCENES = {open: 8, build: 12, detail: 8, close: 8};
export const at = {} as Record<keyof typeof SCENES, number>;
let k = 0;
for (const s of Object.keys(SCENES) as (keyof typeof SCENES)[]) { at[s] = beat(k); k += SCENES[s]; }
export const TOTAL = beat(k);
```

```tsx
<Audio src={staticFile("bed.wav")} startFrom={Math.round(BED_AT * FPS)} />
```

Rules for the grid:
- Shots are whole beats, usually 4 or 8. A block or screen needs at least 3 beats on screen (M2).
- An accelerating cut ladder may step in halves then quarters (`[48, 49.5, 50.5, 51, 51.25]`), then holds.
- Inside a shot, actions land on beats too: pick the action's start so the click lands on a beat.
- The bed's own events get the big moves (B2): drop opens a section, lift = reveal, break = the line, return = the
  cut ladder, a bar line = the logo.
- Music plays from frame 0 (B3). Fit the film to the track; never splice or re-cut the track's beats (B4).
- Every movement on the beat when the music leads, typing included (M9). A kick bump (+0.8% scale decaying per
  kick) is allowed in holds, never in holds marked still (B5).
- Keep beat motion on the element (card, title, number), not the whole frame. Full-frame punches (camera shake,
  frame scale pump, flash) are rare: about three per film, on the strongest hits, far apart.

### Which anchor: grid or real onset

| Event | Anchor |
|---|---|
| Regular cuts (every beat or two) | the grid, `beat(n)` |
| A lone accent, an isolated freeze | the real onset time from `hits`, not a grid point |
| The last hold | the last real onset, confirmed by RMS going quiet (not the reverb tail) |
| A clip or sound effect | its internal peak, not its file start (see `sound.md`) |

Strong accents nearly always sit on whole beats. A half-beat pin needs onset data behind it, not a feeling.

## 3. The slow clock for brand films (M3)

A brand film at full tempo reads too fast. Run the story at half the music: one story beat = two music beats.
Every animation reads the slowed frame, so hard-coded counts slow with it and still land on a music beat.

```ts
import {Easing, interpolate, useCurrentFrame as useRealFrame} from "remotion";
export const FPS = 60, BPM = 120, SLOW = 2;
export const useCurrentFrame = () => useRealFrame() / SLOW;   // story frames
export const T = (60 / BPM) * FPS;                              // one story beat, in story frames
export const b = (n: number) => Math.round((Math.round(n * 2) / 2) * T); // snapped to half beats
export const real = (n: number) => b(n) * SLOW;                 // the same beat in film frames

export const calm = Easing.bezier(0.22, 0.75, 0.2, 1);
// The only way to animate: from/to snap to the T/8 grid; a calm move splits into one push per half beat,
// each landing on the kick and settling before the next.
export const ramp = (f: number, from: number, to: number, ease: (t: number) => number = (t) => t) => {
  const g = T / 8;
  from = Math.round(from / g) * g; to = Math.round(to / g) * g;
  if (to <= from) return f >= to ? 1 : 0;
  const t = interpolate(f, [from, to], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  if (ease !== calm) return ease(t);
  const n = Math.max(1, Math.round((to - from) / (T / 2))), x = t * n, i = Math.min(n - 1, Math.floor(x));
  return (i + calm(x - i)) / n;
};
```

Traps:
- `b(0.25)` is not a quarter beat; it snaps to a half. Use `T / 4` for sub-beat offsets.
- Never pass 0-1 fractions to `ramp`; pass frames. For a fraction use `clamp01((x - a) / (b - a))`.
- Audio, `Sequence` offsets and sound pins use `real(n)` (film frames), never `b(n)`.
- Sync points are the spine. Moving one means re-pinning the shots and sounds around it.

## 4. Voice-led timing

The voice is generated first (`voice.md`), Whisper gives word times, and every move is placed on the word that
says it. A script change then fails the build instead of leaving a move floating.

```ts
type Beat = {n: number; words: [string, number, number][]}; // [word, start s, end s] from Whisper
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9' ]/g, "").split(" ").filter(Boolean);
export const words = (b: Beat) => ({
  at(phrase: string, o: {end?: boolean} = {}) {
    const want = norm(phrase), w = b.words;
    for (let i = 0; i + want.length <= w.length; i++)
      if (want.every((x, k) => w[i + k][0] === x))
        return Math.round((o.end ? w[i + want.length - 1][2] : w[i][1]) * FPS);
    throw new Error(`beat ${b.n}: "${phrase}" is not in the voice`);
  },
});
// <Sequence from={w.at("drag a row")}> ... the drag starts as the words are said
```

- Whisper writes numbers as digits and may merge or split words; anchor on a nearby plain word plus an offset.
- Raw Whisper starts the first word after a pause too soon. `whisper_check.py` corrects it; other word lists may not be.
- A beat's length = its voice plus a short hold, not a grid count.
- More than ~1 s of action with nothing said is dead air (V8): rewrite the line, do not pad.

### Mixed: a voice over a music-led film

Each voice line starts on its scene's first beat. Scene length = the line's length rounded up to whole beats, so
retiming stays one number. The bed ducks under each line (`sound.md`).

### Mixed: one long take over one uncut track

The words cannot move, but the silence between phrases can. Use it to land the big moves on the beat.

1. Slide the track so its drop sits on the film's biggest landing. That landing is now fixed.
2. Work outwards from it: later landings first to last, then earlier ones last to first.
3. Give each landing a pause of its own, lying between it and the landing fixed before it. Then setting one never moves
   another. The pause must be a real one (`voice.md`, section 8).

```python
# add[k] = silence put before word k, s;  now(k) = word k's time with every pause so far;  slam() = the fixed landing
for word, offset, pause in LANDINGS:                     # offset = landing minus word, s
    off = (now(word) + offset - slam()) / BEAT           # beats away from the slam
    miss = (round(off) - off) * BEAT * (1 if word > SLAM_WORD else -1)   # before the slam, more silence moves it earlier
    if add[pause] + miss < 0.03: miss += BEAT            # never less than no pause
    add[pause] += miss
```

On one 42 s film at 116 BPM this put eight landings within 0.03 of a beat, changing each pause by less than half a beat. The
music's own attacks then sat within 5 ms of the three that were measured.

## 5. Check every cut

Do not trust the numbers; measure.

1. **Onset check** (`scripts/onset_check.py`, cut list or mp4 in, per-cut error in frames out). For each cut, find
   the nearest onset (`librosa.onset.onset_detect(..., units="time")`). Move any cut more than 1 frame off (B1) to
   the nearest beat or half beat that has a hit. Quiet-intro beats often have none.
2. **Render-back check** (only on a render the user asked for, H1). Pull the audio out and re-measure:
   `ffmpeg -i out.mp4 -vn -acodec pcm_s16le render.wav`, then run the grid fit on it and compare each designed cut
   frame with the nearest measured beat.
3. **A constant offset is the encoder, not the grid.** If every cut is off by the same amount, measure it by
   cross-correlating the source bed with the render's audio. AAC encoder priming adds roughly 1024-2112 samples
   depending on the encoder (about 1.3 frames at 30 fps, 48 kHz). Keep it in its own constant and never fold it
   into `t0`:

```ts
export const SOURCE_T0 = 0.512;           // from the analysis json; never edited
export const OUTPUT_OFFSET = 0.0;         // measured per pipeline (Remotion version, codec, rate, container)
const beatSec = (n: number) => SOURCE_T0 + OUTPUT_OFFSET + n * (60 / BPM);
```

Re-measure the offset whenever the pipeline changes. Then apply the 1-frame test to what is left.

Frame rate sets the floor: rounding to frames costs up to 16.7 ms at 30 fps and 8.3 ms at 60 fps. Do not claim
finer sync than the frame rate allows.

## Traps that cost a round

- Pinning the biggest slam on a half beat when the strongest kick was on the whole beat next to it.
- Cutting on every detected kick: the film reads as shaking to the beat.
- Rounding to frames early in the pipeline; errors stack. Keep seconds until the clock.
- Re-timing a shot without re-pinning the sounds after it.
