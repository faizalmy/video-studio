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

## Choosing the music (taste)

Rank the evidence: what this user kept or turned down before, then the film itself, then videos they admire, then articles.
1. **Look for their past choices first** (brand file, notes, earlier projects). One "use other music" from them beats any rule here.
   Reuse a kept track exactly as it was kept, speed and pitch included: the raw file is a different track to their ear.
2. **Say what the track must do** before searching: where it stays thin, where it opens up, where it stops. Then look for a track
   that already does that, not a track that is merely nice.
3. **Reject on numbers, choose by ear.** Measured on 14 well-made explainers and ads plus one reel, voice removed: 11-31% of the
   energy sits at 300-1200 Hz, and cutting everything under 200 Hz costs 3-7 dB. A track that is nearly all sub bass, or nearly
   mono, sounds full on headphones and empty on a phone. Our first pick lost 13 dB and was the worst of the set.
   Most landed near 105-129 BPM, but the beat tracker leans to 120, so do not treat that as a rule.
4. **Try it under the finished picture**, not alone. If the choice is open, send two or three clearly different styles with the same
   effects, and say which you would pick. It saves rounds.
5. **Check the licence covers this film**, and keep the credit line with the project when one is owed.

Where working composers, editors and music libraries agree (a handful of articles, opinion, no tests): test against the picture early, leave silence, do not
fill every gap, no lyrics under speech, and land the big sections on the big moments without matching everything. They disagree on
style: some call the soaring launch track worn out, others still sell it.

## A detail layer under the big hits

When the user asks for more detail, do not add more hits. Keep the 8-12 big ones and put a second, much quieter layer under them.
Tried on one 45 s film (11 big moments, about 240 small sounds); balance was measured, the user's verdict is not in yet.
- **Levels, above 200 Hz:** small sounds about 3-9 dB under the music (average of a section), big hits from just over it to about 17 dB over it, the turning points the strongest.
- **Runs are one gesture.** Seventy counted tiles become a light roll driven by the same timing function as the picture, with a
  minimum gap (2-3 frames), two or three files in turn, and small changes of level and pitch.
- **Only light, dry files in a fast run:** a card, a switch, a fingertip. Wood knocks, boxes and cracks at 15-30 a second were
  labelled gunfire or firecrackers by a sound-recognition model. One low phone buzz under room noise was labelled a fart.
- **Let the sound tell the story:** a scan ticks once per row and goes silent over the part it cannot read; things that mend rise in
  pitch, things that break fall; the same event always uses the same file.
- **Give each place its own air:** a faint room (a cafe, a quiet hum) that changes when the scene changes, plus a short echo that
  matches. Around 8-13 dB under the music. Turn a room with voices down once there is a narrator.
- **Place sounds left and right** from where the object is on screen, at about two thirds of the distance.
- **Tune only what has a note.** Measure which effects hold one clear pitch (here a rim and a coin) and move those into the key.
- **Hold the breath:** drop the music by about 11 dB after the worst moment and let the picture's own sounds play alone.
- Remotion's `Audio` was not used for panning, echo or pitch; bake the layer to one file with a script that reads the same story moments as the picture, then
  place that one file in the film. The picture does not change, so a new mix goes onto the finished video without rendering it again.

## One uncut track can carry the story

Our own method, tried on one film, first silent, then with a voice. The user picked the track; nobody has commented on the fit by ear. The reference that prompted it does not do
this: its music changes on its own 8-bar grid (`styles/object-handoff.md`).
- Pick a track that starts thin and gets its drums later. List its bars: where the drums enter, where they break, where they return.
- Slide the whole track (never cut it) until the drums enter at the film's first big turn, then see where its own break falls.
  In that film one start point put the drums, the break and the return within 10 frames of three turns of the story.
- Fine-tune by a few frames so a beat lands on the biggest effect. Hang the start on that moment, not on a number.
- With no voice, play the thin part louder (about 4 dB): a quiet opening is lost on a phone. With a voice, 2 dB was enough.
- Dip the music to a quarter for 10 frames under the biggest hit. It makes room, stops clipping and sounds bigger.
- A voice moves the story and the fit with it: slide again, check the track is still long enough, and look where its break
  falls now. The other landings go back on the beat through the voice's pauses (`beat-sync.md`, section 4).
- One sound per meaning: the same event gets the same sound every time, at a strength that fits.

## Adding a voice to a finished mix

Measured on one film. The user asked for the render after the preview, without a word on the balance.
- **Set the voice by measurement, not by a volume number.** Compare it with the music above 200 Hz, and measure the voice while it
  speaks, not over its pauses. This film uses 9 dB over the music, and about 10 is the safe start; at 15 dB one user could no longer hear the music.
- **Even the voice out first** with a light compressor (3:1). An excited read swings about 8 dB between phrases; that is no
  reason for a new take.
- **Make room around it:** room sound with people in it drops to about 16 dB under the music, and the opening boost halves.
- **Look word by word:** voice against music plus effects for the 0.45 s from each word's start. Half the words were more than
  10 dB clear. Where one is buried, lower the effect on it, not the whole bed. The last word of a phrase always reads low because
  the silence after it is counted; leave those alone.
- **Run Whisper on the finished mix**, once as it is and once with everything under 250 Hz removed, as a stand-in for a phone.
  Every word must come back. That proves it can be understood, not that it sounds good.
- **Loudness** about -14 LUFS, peak under -1 dBFS. See where the limiter takes off more than 3 dB: on the biggest landings
  only is fine (6 of 4,181 slices of 10 ms here).

## Phones cannot play deep bass

Sub thumps, slams and kicks sit almost wholly below 200 Hz, so on a phone the biggest moment can be silent (judged with a 200 Hz filter, not on a real phone). Compare each effect
with the music above 200 Hz only. Where it loses, add a short dry crack on the same frame at about the same volume number, or
pick a grittier bass note. Two files on one frame count as one hit (S1).

## What reads cheap (S2, S3)

| Avoid | Why |
|---|---|
| Cartoon sounds: pops, sparkles, chimes, boings | toy-like, off-brand for product UI |
| Synth UI tones, glitches, typewriter clacks | the stock "tech" kit; reads as a template |
| Famous free tracks and stock packs | heard in countless videos; "too common". Single recordings of real objects are fine |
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
    meta[name] = {"length": round(len(a) / SR, 3), "peak_s": round(float(np.argmax(np.abs(a).max(1)) / SR), 3)}
json.dump(meta, open("final/meta.json", "w"), indent=1)
```

## Pin by the peak (S5, `scripts/sfx_pin.py`)

The ear hears the peak, not the file start. A riser peaks at its end; a whoosh peaks in its middle.

```
from = hitFrame - peak_s * fps - outputOffsetFrames
```

```tsx
import meta from "../public/sfx/meta.json";
const OUTPUT_OFFSET_F = 0;  // measured once per render pipeline; see beat-sync.md section 5
type Hit = [name: keyof typeof meta, frame: number, volume: number];
const HITS: Hit[] = [["impact", beat(16), 0.9], ["rim", at.detail + beat(2), 0.5], ["riser", beat(32), 0.6]];

export const Sfx: React.FC = () => <>
  {HITS.map(([name, hit, volume], i) => {
    const from = Math.round(hit - meta[name].peak_s * FPS - OUTPUT_OFFSET_F);
    return (
      <Sequence key={i} from={from} durationInFrames={Math.ceil(meta[name].length * FPS) + 2}>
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
- No ears available? Run a sound-recognition model on the effects alone, section by section. It cannot judge taste, but it catches a run
  that reads as gunfire, a buzz that reads as a joke, or a hit that is not heard as a hit. Say that nobody has listened yet.
- Nothing clips: the mixed peak stays under -1 dBFS. Export the sound alone to check it (a composition with only the audio, `--codec=wav`),
  and look for the frame where it peaks: usually an effect on top of a kick.
