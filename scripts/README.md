# scripts

Python 3 tools for the skill. Each has `--help` and a `--self-test` that runs offline on synthetic data.
Install: `python3 -m pip install -r requirements.txt` (plus ffmpeg; node and Remotion for `stills.py`).

- `beat_grid.py` music bed to beat grid json: BPM, beat 0, bars, hits, drop, half/double check, Remotion offsets.
- `onset_check.py` cut frames (or beat numbers plus a grid) against an audio file or render: per-cut error in frames, flags over 1.
- `sfx_finalize.py` raw sound-effect takes to trimmed, faded, levelled finals plus `meta.json` (length, peak time, peak level).
- `sfx_pin.py` hits by frame or beat plus `meta.json` to Sequence `from` frames, printed as a TS array.
- `voice.py` ElevenLabs v3 narration: `plan` (seconds and credits), `gen` (paid, needs `--yes`), `post` (breaths, junk, tails), `check`.
- `whisper_check.py` voice take vs script: word diff (digits read as words), word count, wpm, word times json (starts moved to where the voice begins); `silences()` lists the real pauses.
- `stills.py` Remotion stills: frame lists, labelled contact sheet, zoom crops, render-twice pixel compare.
- `captions.py` word-timed caption chunks (1-4 words, prefer 2-4; one key word) from Whisper words, a TTS alignment, or an srt.
- `match_score.py` rebuilt shot vs its reference, every frame: SSIM with and without blur, compression ceiling, event timing, worst frames, side-by-side video.
- `study_video.py` reference video to contact sheets, transcript, pace, motion, colour and loudness numbers; run it on your own render too and compare.
- `trace_move.py` follow one thing through a video (position and size per frame), then fit about 20 standard curves to the track: curve, start frame, length.
- `check_cards.py` lint `cards/**/*.md` and rebuild `cards/INDEX.md`.
