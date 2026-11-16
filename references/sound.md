# Sound: few hits, pinned by peak, under a licensed bed

No sound files ship with this skill. The user brings their own music and effects, and the brand file says which
set is allowed. Generating or buying any audio is a paid call: ask first (H2).

## Order of work

1. Lock the picture first. Every change to a shot's length after sounds are pinned means re-pinning all the
   sounds after it.
2. Write every pin relative to a beat or a shot start (`beat(n)`, `at.scene + offset`), never a bare frame number.
   Then a retimed shot carries its sounds with it.
3. Finalize each file once, measure its peak, then pin by the peak.
4. Set levels, then listen in the Studio preview.

## How many, and where (S1, S4)

- About 8 hits per 30 s, on the big moves only: a section opening, a reveal, the mark landing, a cut ladder.
  A sound on every small animation reads as crowded.
- When the bed already has strong drums, let the drums carry the rhythm; add a sound only where the picture does
  something the music does not.
- A brand film may drop clicks entirely and keep only impacts and slams. The brand file decides.
- A promo that was "too fast with too much sound" came back as a calm cut with fewer hits (M5). Fewer is the
  default fix.

## What reads cheap (S2, S3)

| Avoid | Why |
|---|---|
| Cartoon sounds: pops, sparkles, chimes, boings | toy-like, off-brand for product UI |
| Synth UI tones, glitches, typewriter clacks | the stock "tech" kit; reads as a template |
| Free stock-library packs | heard in countless videos; "too common" |
| Machine sounds: ratchets, servos, gear whirs | mechanical noise, not a product moment |
| A rising synth glide | reads as a cheap zoom effect, not a reveal |
| The same sample fired many times in a row | machine-gun effect |

What held up instead: dry, close, physical sounds named after a real object (a mouse button, a finger snap, a
drum rim, a door slam), sub thumps on the big moves, an air whoosh for a fast wipe. Short, tight tails.

If a run of the same event must have sound (cards dealing in), alternate two takes, step the volume down along
the run, and when the run gets too fast to hear each one, give it one sweep instead of one sound per element.

## Generating effects (when the user approves the cost)

- Name a concrete object: "single mouse button press, close-mic, dry". Words like "quiet", "soft" or "muted" came
  back near silent (S6).
- Say the length in words ("for three seconds"); otherwise a bed can come back under a second.
- Generate a few takes, measure each take's peak level and peak time, and pick by ear plus numbers.
- Only use generated audio where the user's plan allows it; never redistribute it with the project.

## Music (B4)

- From a licensed library whose licence covers this use (the brand file names the source). Never ship it.
- Generated beds took many rounds and were dropped; a beat-spliced, re-cut track was rejected outright.
  Pick a track that already fits, then fit the film to it (`beat-sync.md`).
- Start the bed on the bar you want under frame 0 with `startFrom`; do not cut its middle.

## Finalize one-shots (`scripts/sfx_finalize.py`)

Raw takes have silence or a slow attack before the hit and long noise after it. Finalize each file once:

- **One-shots:** start 40 ms before the peak, keep a fixed tail after it (about 0.2 s for a click or rim, 0.4-0.6 s
  for a whoosh or slam, about 0.9 s for a sub thump).
- **Beds and risers:** keep the whole length.
- **Every file:** 40 ms linear fade at the end; normalise the peak (about -1 dBFS for the loudest impacts, -3 for
  most, -4 to -6 for subs and beds).
- Write `meta.json` with each file's length and peak time, so pins never guess.

```python
import json, subprocess, wave, numpy as np
SR = 48000
PICKS = {"impact": ("raw/impact-2.wav", 0.6, -1), "rim": ("raw/rim-1.wav", 0.2, -3), "riser": ("raw/riser-1.wav", None, -3)}
meta = {}
for name, (src, tail, db) in PICKS.items():
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(pcm, np.float32).reshape(-1, 2).copy()
    pk = int(np.argmax(np.abs(a).max(1)))
    if tail is not None:                          # one-shot: 40 ms before the peak, fixed tail after it
        a = a[max(0, pk - int(0.04 * SR)):pk + int(tail * SR)]
    f = min(len(a), int(0.04 * SR)); a[-f:] *= np.linspace(1, 0, f)[:, None]
    a *= 10 ** (db / 20) / np.abs(a).max()
    with wave.open(f"final/{name}.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(a, -1, 1) * 32767).astype("<i2").tobytes())
    meta[name] = {"seconds": round(len(a) / SR, 3), "peak": round(float(np.argmax(np.abs(a).max(1)) / SR), 3)}
json.dump(meta, open("final/meta.json", "w"), indent=1)
```

## Pin by the peak (S5, `scripts/sfx_pin.py`)

The ear hears the peak, not the file start. A riser peaks at its end; a whoosh peaks in its middle.

```
from = hitFrame - peakSeconds * fps - outputOffsetFrames
```

```tsx
import meta from "../public/sfx/meta.json";
const OUTPUT_OFFSET_F = 0;  // measured once per render pipeline; see beat-sync.md section 5
type Hit = [name: keyof typeof meta, frame: number, volume: number];
const HITS: Hit[] = [["impact", beat(16), 0.9], ["rim", at.detail + beat(2), 0.5], ["riser", beat(32), 0.6]];

export const Sfx: React.FC = () => <>
  {HITS.map(([name, hit, volume], i) => {
    const from = Math.round(hit - meta[name].peak * FPS - OUTPUT_OFFSET_F);
    return (
      <Sequence key={i} from={from} durationInFrames={Math.ceil(meta[name].seconds * FPS) + 2}>
        <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
      </Sequence>
    );
  })}
</>;
```

- Always give `durationInFrames`; a long file left open keeps sounding after its action.
- One `HITS` list per composition, each row commented with the picture move it serves.
- A riser into an impact: pin the riser's peak and the impact on the same beat, not the riser's start.

## Mix levels

Remotion `volume` is a multiplier on the file, not a target loudness. The values below assume peak-normalised
files; a file recorded quiet (peak under about -12 dBFS) gets buried at any multiplier, so re-finalize it.

| Layer | Level that held |
|---|---|
| Voice | 1.0 |
| Bed under a voice | about 0.3 |
| Bed with no voice (brand film, reel) | about 0.6 |
| Duck under each voice line | bed x 0.5-0.55 (about 5-6 dB), eased over 3-6 frames each side |
| Duck under a quiet construction scene | bed x 0.75, eased over its first and last beat |
| Effects | 0.4-0.9; louder = more important; the loudest effect is the film's biggest moment |

```tsx
const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
// VOICE: [startFrame, lengthFrames] per line, read from the wav files
const duck = (f: number) => VOICE.reduce((g, [s, len]) =>
  Math.min(g, interpolate(f, [s - 4, s, s + len, s + len + 6], [1, 0.55, 0.55, 1], clamp)), 1);
const bedVolume = (f: number) =>
  0.3 * duck(f) * interpolate(f, [0, 3, TOTAL - 45, TOTAL - 1], [0, 1, 1, 0], clamp);
<Audio src={staticFile("bed.wav")} startFrom={Math.round(BED_AT * FPS)} volume={bedVolume} />
```

- **Music stops:** cutting the bed out for a moment (3-frame fade) so one line or one sound plays alone, then
  bringing it back on a hit, is a strong move. Use it once or twice per film, not as a habit.
- Fade the bed out over the last 1-1.5 s; never end on a hard cut mid-bar unless the bar ends there.

## Check

- Preview in Studio with sound on, at the volume a viewer would use. Listen once for crowding and once for sync.
- On a render the user asked for: confirm effect peaks land on their frames (cross-correlate two or three sharp
  effects against the render's audio; a constant offset is the encoder, fix it once in `OUTPUT_OFFSET_F`).
- Nothing clips: the mixed peak stays under 0 dBFS.
