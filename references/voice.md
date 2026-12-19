# Voice: ElevenLabs v3, warm, checked

Recipe for narration with ElevenLabs `eleven_v3` (the profile may name another provider; the checks still apply).
`scripts/voice.py` wraps it: plan (seconds and credits), gen (paid, needs `--yes`), post (breaths, tails, junk cut,
Whisper check), check.
The voice id, model and brand pronunciations come from the brand file and profile, never from this skill.

## 0. Before any call (H2)

- The script passes `copy.md`'s checklist first. A word changed after generation costs a whole beat.
- Count characters per beat (characters = credits). Tell the user the total and the balance; generate only on a yes.
- One script module per video: a list of beats (`n`, `title`, `say`), the target WPM, and a `TTS` list of voice-only
  spellings (brand IPA, numbers as words, words the voice breaks on, each from the brand file).

## 1. Size the script (V7)

Plan at about **155 words per minute** with a short breath between sentences.

| Beat length | Words |
|---|---|
| 3 s | ~8 |
| 6 s | ~15 |
| 10 s | ~26 |

`words = seconds * 155 / 60`. Never speed up the voice or the cursor to make a line fit; give it more room or cut
words. (v3 ignores the `speed` setting anyway.) Raw v3 runs near 170 wpm; the breath pass below brings it to ~155.
An excited read is faster: one take (`eleven_v4`, one paragraph, 108 words) ran 179 wpm with pauses for a tenth of it, so a
film timed at 155 was 9 s too long for it. Expect that gap, and fill it as in section 8.

## 2. The call

Settings that held: `stability 0.5, similarity_boost 0.75, style 0.0, use_speaker_boost true`. Use the
`/text-to-speech/{voice_id}/with-timestamps` endpoint: the character alignment is what makes the primer cut exact.

Build the text:
- **`[calmer] ` tag first** when a calm read is needed. A take that came out too energetic gets regenerated with
  the tag, never pitch-shifted (V5).
- **End with `" ..."`.** v3 sometimes cuts the last word; the trailing dots stop it.
- **Pronunciation from the brand file (V4):** write the word as IPA inside slashes, stress mark included,
  e.g. `/ˈbɹændli/` for a made-up "Brandly". Each call still reads it a little differently, and Whisper cannot
  judge it: the user judges every take of a brand word by ear. If it fails twice, rephrase the sentence. A word
  right before the brand name can prime it wrong; a brand word read cleanly when it sat right after the tag at
  the start of the call.
- **Check the alignment:** the returned characters must equal the sent text exactly; otherwise write nothing.

## 3. Warm primer (V2)

A cold call opens like a different speaker. Every beat after the first goes warm. This applies to multi-beat
voice; a Short voiced in one call has no previous beat and no primer.

1. Take the previous beat's last sentence (the last two if the last has under 6 words).
2. Send `tag + primer + " " + beat + " ..."` in ONE call.
3. Cut the primer off at the midpoint between its last character and the beat's first character, but no earlier
   than 60 ms before the first character (so the cut never eats into a long gap's breath).

```python
def last_sentence(say):
    p = re.split(r"(?<=[.?!])\s+", say.strip())
    return p[-1] if len(p[-1].split()) >= 6 else " ".join(p[-2:])

full = tag + primer + body                     # primer = last_sentence(prev) + " "
a = r["alignment"]                             # from the with-timestamps response
assert "".join(a["characters"]) == full
j = len(tag) + len(primer)                     # index of the beat's first character
p_end = a["character_end_times_seconds"][j - 2]
t0 = a["character_start_times_seconds"][j]
cut = max((p_end + t0) / 2, t0 - 0.06)
# ffmpeg -ss {cut} -i full.mp3 beat.mp3 ; shift the alignment times by -cut
```

Beat 1 has no previous line and goes cold. Keep the full take (`.full.mp3`) beside the cut one for checks.

## 4. Regenerate whole beats (V1)

Never splice a regenerated sentence into a take: each call is a separate performance and the patch sounds like
another voice. Re-roll the whole beat, warm. Keep the old take as `<stem>.rN.*` until the new one is approved.

A regenerated beat keeps the old take's length (V6), so the cut around it does not move. Fill a shortfall with a
few true script words, not silence.

## 5. Post: breaths, junk, tails

**Breaths.** Insert a 0.4 s pause after each sentence end (`. ? ! :`), at the **quietest 10 ms** of the gap
between the two words (searched 0.1 s past each edge), never at Whisper's gap midpoint: that can sit inside a
word's tail and chop it. Both edges of each inserted pause should read under about -55 dB. Shift the word times
by the pauses inserted before them. **Only inside a real pause:** where the voice runs straight on, even the quietest
10 ms is a hole in the speech. Whisper reads through such a hole and a click test does not see it, so `voice.py post`
checks for real silence, skips the place and says so. An action-heavy beat can take a longer gap (0.8 s).

```python
def quietest(a, t0, t1, sr=48000, win=0.01):
    t0, t1 = t0 - 0.1, t1 + 0.1
    m = np.abs(a).mean(1)
    best = min(np.arange(t0, max(t0 + win, t1 - win), win),
               key=lambda t: m[int(t * sr):int((t + win) * sr)].mean())
    return best + win / 2
```

**Junk after the last word.** v3 sometimes speaks past the closing `" ..."` (a stray "Let's see." or gibberish).
If Whisper's last word is not the script's last word, cut at `min(end + 0.15, midpoint to the next word)`,
fade 40 ms, pad 0.2 s, and trim the words json.

**Tails.** After the last word, cut at the first 50 ms window that stays under -45 dB (plus 30 ms), fade out 40 ms,
then add 0.2 s of silence. If no quiet stretch exists, fade at the file end and listen.

```python
m = np.abs(a).max(1); win = int(0.05 * sr); thr = 10 ** (-45 / 20); cut = len(a)
for i in range(int(last_word_end * sr), len(a) - win, int(0.01 * sr)):
    if m[i:i + win].max() < thr:
        cut = i + int(0.03 * sr); break
a = a[:cut]; f = int(0.04 * sr); a[-f:] *= np.linspace(1, 0, f)[:, None]
```

## 6. Whisper check (V3)

`scripts/whisper_check.py`: wav + script in, word diff and word frames out. Uses `mlx_whisper` with
`whisper-large-v3-turbo` and `word_timestamps=True`.

```bash
uv run --python 3.12 --with "numpy<2.3" --with mlx-whisper python whisper_check.py beat.wav script.py --beat 3
```

numba (under mlx_whisper) breaks on newer numpy; pin it in the run, do not touch the system numpy.

Flag a beat for regeneration when:
- **Word count is short.** v3 can drop a whole sentence while its alignment still matches the text; a beat with
  clearly fewer words than the script (and a wpm far above 170) dropped one.
- **Extra words** appear after the last scripted word (cut them, section 5).
- **Changed words** that matter: "screens" vs "screams", "in" vs "on". Check these by ear; Whisper may hear a right
  word wrong, or a wrong word right.

Never pay for a retake on the flag alone; read what changed. Whisper writes numbers as digits, and that once marked a
take with every word right "REGENERATE?". The script now compares 0 to 999 as words; years and longer numbers can still trip it.
It also moves early word starts. Whisper starts the first word after a pause too soon: by up to 0.4 s on one raw take (14 of 108
words), and by up to 1 s once silence had been added to it. Captions then light up in the silence. Under music it cannot
correct this, so take word times from the clean voice, never from the mix. Its wpm counts "twenty-three" as two words.

Then the user listens to every brand word and every flagged spot. A word can transcribe right and still sound
wrong.

## 7. Fit the voice to the picture

- Moves land on the words that say them (`beat-sync.md` section 4, `words(n).at`).
- More than ~1 s of action with nothing said is dead air (V8): rewrite the line to describe the action as it
  happens, then regenerate the beat.
- A sentence that lists several actions makes the screen rush. Split the wav at its existing pauses and add a gap
  sized to each action (~0.8-1.2 s); find pauses with `silences()` in `scripts/whisper_check.py` and cut mid-pause.
- The user previews the voice in place before anything is rendered (R1).

## 8. A voice for a film that is already animated

Done once: a 45 s film timed on estimates, a 36 s take, a 42 s result. No words cut, no speed change, no move redrawn.
It works because every move, caption and sound was already hung on a word or a shot start, not on a frame number.

1. **Try the new script on a copy of the project before paying.** Types pass, every move and sound still finds its word, and
   the captions hold the same words as the script. A broken anchor is free to fix there.
2. **Keep the raw take untouched.** One small script reads it and writes two files: the voice with its pauses, and a json of
   word frames that the film reads instead of the estimates. Change the script and run it again; never edit the two by hand.
3. **List every story moment with the frames until the next one.** Where a move no longer fits, in this order: start it earlier
   (up to about 0.5 s before its word, B7), add silence before the next phrase, shorten the move.
4. **Add silence only in real pauses** (at least 0.13 s, 34 dB under the loudest speech), and let the script stop if a cut falls
   outside one. Eleven pauses of 0.1 to 0.8 s gave the film 4 s back. Some phrases have no pause before them: put the
   room one phrase earlier or later.
5. **Use the same pauses to put the big landings on the beat** (`beat-sync.md`, section 4).
6. **Put the first caption on frame 0**, even if the voice starts a few frames later (P1).
7. **Check:** stills at every moment that moved and between them, the jump check in `qa.md`, then the mix check in `sound.md`.

## Traps

- A cold beat between warm ones: the voice changes mid-video.
- Splicing one fixed word from another take: only as a free fix the user accepts by ear; if rejected, regenerate.
- Overwriting a file the editor or NLE already cached: write the new take under a new name.
- Generating before the script is final: every later word change costs a beat.
- Putting a pause where the film needs room instead of where the voice breathes.
