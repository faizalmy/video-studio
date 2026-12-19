# Captions

| Format | Captions |
|---|---|
| Short (vertical, voice) | yes, word-timed (K1) |
| Reel with voice | yes, same spec |
| Promo, brand film | none; the voice or the music carries it (K2) |
| Guide | none by default; the platform's own subtitles from the script |

## The Shorts spec (K1)

- **Style: the QR film's, always (K4).** `WordCaptions` from `kits/object-handoff.tsx` at its defaults with
  `font="Avenir Next"`, `accent="#c4fa41"` (or the brand file's accent), `stage`, `glow`: said words regular grey
  `#8a8a8a`, the word being spoken bold white, the key word bold in the accent with a glowing underline. Never
  all-white heavy captions, and never override the weights or colours to one value (rejected 18 Dec 2026).
  About **92-104 px on a 1080-wide frame** (the QR film: 100 at top 300). No plate.
- **Lines:** one line, or two balanced lines ("in less than / one minute"), never three. Centred.
- **Chunk:** 1-4 words, prefer 2-4.
- **Place:** the emptiest height inside the safe area (ledger L4: y 220-1440, x 140-940 on 1080x1920), measured
  from the real frame (below). Usually its lower band, about y 1250-1440 (two lines start higher so the bottom
  stays at or above 1440); higher in the area when that band is busy.
- **Hook:** the frame 0 hook is a short title line, a separate element from the caption track, sized to fit the
  safe area at its own size. Captions start with the voice, not on frame 0.
- **Key word:** one per line, marked as a tonal shift (below).
- No em dashes (W7). Caption the script's words, never demo data on screen (H5).

## Chunking from the voice

Captions follow the voice's word times (`voice.md`, Whisper or the TTS alignment), never estimates in the final cut.

1. Break phrases at punctuation (`. , ?`).
2. A phrase over 4 words splits in half (first half gets the extra word).
3. A lone last word joins the chunk before it.
4. A chunk shows from its first word's start to the next chunk's start if that gap is under 12 frames; otherwise
   until 8 frames after its last word. The last chunk holds 12 frames past its last word.

```python
phrases, cur = [], []
for w in ws:                                   # ws: [(text, start_s, end_s)] for one line
    cur.append(w)
    if w[0][-1] in ".,?": phrases.append(cur); cur = []
if cur: phrases.append(cur)
caps = []
for ph in phrases:
    h = (len(ph) + 1) // 2
    for chunk in ([ph[:h], ph[h:]] if len(ph) > 4 else [ph]):
        caps.append({"from": round(at + chunk[0][1] * FPS), "end": round(at + chunk[-1][2] * FPS),
                     "words": [[t, t.strip(".,?").lower() in KEY] for t, _, _ in chunk]})
for a, b in zip(caps, caps[1:]):
    a["to"] = b["from"] if b["from"] - a["end"] < 12 else a["end"] + 8
caps[-1]["to"] = caps[-1]["end"] + 12
```

Matching script words to Whisper words: Whisper writes "forty-four" as `44` and may split "backend" into "back end".
Match one word, two joined words, or a digit alias; keep the script's spelling on screen.

`scripts/captions.py` produces this json from Whisper words, a TTS alignment, or an srt plus Whisper words.
`kits/captions.tsx` `CaptionTrack` renders it; `KaraokeCaption` (below) reads raw Whisper words instead.

## Karaoke variant

For a caption that sits under a card or capture, not over full-screen UI.

- Chunks of up to 4 words, broken at `.` or `,`.
- The word being said sits on an ink bar with paper-coloured text; words already said are ink; words still to come
  are a pale tint of the ink. All three are tones of one ink, no extra hue.
- The tested build ran at 64 px, smaller than K1 because it shared the frame with a large capture. Check it at phone
  size before using it smaller than K1.

```tsx
const Chunk: React.FC<{toks: {text: string; s: number}[]; top: number}> = ({toks, top}) => {
  const t = useCurrentFrame();
  const settle = interpolate(t, [toks[0].s - 3, toks[0].s + 5], [14, 0], clamp);
  return (
    <div style={{position: "absolute", left: 140, right: 140, top, display: "flex", flexWrap: "wrap",
                 justifyContent: "center", transform: `translateY(${settle}px)`}}>
      {toks.map((x, i) => {
        const on = t >= x.s && (i === toks.length - 1 || t < toks[i + 1].s);
        return <span key={i} style={{fontSize: 64, fontWeight: 700, lineHeight: 1.15, padding: "2px 14px 6px",
          borderRadius: 14, background: on ? INK : "transparent", color: on ? PAPER : t >= x.s ? INK : PALE}}>
          {x.text.replace(/[.,]$/, "")}</span>;
      })}
    </div>
  );
};
```

The chunk appears on its first word and settles by position only. Never fade a caption in from opacity 0 (H3):
if the fade does not run, the words are gone.

## Placement: the emptiest height

A fixed lower-third spot was rejected; captions go where the frame is empty. This is a method, measured per shot
from real stills, not guessed:

1. Render 3-5 stills across the shot (`scripts/stills.py`).
2. Inside the safe area (L4), slide a caption-height band down and score how busy each band is (edge density or
   pixel variance of the grayscale still).
3. Take the band with the lowest score across all stills. Prefer the lower band (about y 1250-1440) when scores tie.
4. Keep that spot for the whole shot. Captions that jump between chunks read as broken; move only on a cut.
5. When nothing is empty, use the lower band of the safe area and keep the dark edge on the type.

Stay clear of the platform's own overlays (title, buttons, progress bar): check where the target app draws them.

## Key word

One key word per line, the word the line is about ("prompt", "chart", "yours"). The colour comes from the brand
file's Captions section, or the profile. With nothing set, use a tonal step: a value much lighter or darker than the
rest, a heavier weight, or the inverse bar used for the karaoke word. Under K4 the key word is bold in the accent
(lime `#c4fa41` by default) with its glowing underline; a single word may take its own meaning colour through its
`tint` (the QR film's red "can't"). Never a stray coloured word at the end of a tall line.

Key words come from the script, never from demo data in the footage (H5).

## Phone-size check

Every caption and every on-screen word must read on a phone:
- K1 size or larger for captions; the UI under them zoomed 2-3x on the part being talked about (C5).
- Look at each still scaled to ~360 px wide. If a word needs effort, it is too small or too low in contrast.
- Frame 0 of a Short already shows the hook words, readable at that size (P1).
- No caption sits over the thing being shown.

## Traps

- Captions timed from script estimates and never re-timed to the real voice.
- Re-timing to the real voice and losing the first caption on frame 0, because the voice starts a few frames in. Pin the first
  word to frame 0.
- Three-line captions from long phrases that were never split.
- A caption that covers the result the line is talking about.
- Captions on a promo or brand film (K2).
- Captions forced to one colour and one heavy weight (all-white Inter 800): the grey, white and accent steps of K4 are
  what make the spoken word and the key word read.
