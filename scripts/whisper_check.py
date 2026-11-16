#!/usr/bin/env python3
"""Whisper check of a voice take against its script: word diff, word count, word times. (voice.md section 6)

Usage:
  whisper_check.py BEAT.wav SCRIPT [--beat N] [--fps 30] [--out BEAT.words.json] [--words BEAT.words.json]
  whisper_check.py --self-test

SCRIPT: a .txt file, a .py script module with BEATS ([{n, title, say}], pick one with --beat N), or the text itself.
--words reuses a words json instead of transcribing (no model run).
Output: one line with script vs heard word counts, similarity, wpm and the changed words; REGENERATE? when the
count is short, extra words follow the last scripted word, or similarity is under 0.95 (exit 1). --out writes
[{word, start, end, frame}] for word-timed moves and captions.

Transcriber: mlx_whisper (whisper-large-v3-turbo) when importable, else openai-whisper (turbo). numba, which
both pull in, breaks on numpy 2.3+: run in an env pinned below it, without touching the system numpy:
  uv run --python 3.12 --with "numpy<2.3" --with mlx-whisper python whisper_check.py beat.wav script.txt
Whisper writes numbers as digits and may split or merge words; check flagged words by ear.
"""
import argparse, difflib, importlib.util, json, os, re, sys

MLX_MODEL = "mlx-community/whisper-large-v3-turbo"


def transcribe(path):
    """[{word, start, end}] with word timestamps. Downloads the model on first use."""
    try:
        import mlx_whisper
        r = mlx_whisper.transcribe(path, path_or_hf_repo=MLX_MODEL, word_timestamps=True)
    except ImportError:
        try:
            import whisper
        except ImportError:
            raise SystemExit("whisper_check: install mlx-whisper (Apple silicon) or openai-whisper, numpy<2.3")
        r = whisper.load_model("turbo").transcribe(path, word_timestamps=True)
    return [{"word": w["word"].strip(), "start": round(float(w["start"]), 3), "end": round(float(w["end"]), 3)}
            for s in r["segments"] for w in s.get("words", [])]


def norm(s):
    return re.findall(r"[a-z0-9']+", s.lower())


def compare(script, words):
    want = norm(script)
    heard = norm(" ".join(w["word"] for w in words))
    sm = difflib.SequenceMatcher(None, want, heard, autojunk=False)
    ops = sm.get_opcodes()
    diffs = [(" ".join(want[a:b]), " ".join(heard[c:d])) for t, a, b, c, d in ops if t != "equal"]
    extra = bool(ops) and ops[-1][0] == "insert" and ops[-1][1] == len(want)
    span = (words[-1]["end"] - words[0]["start"]) if words else 0
    wpm = round(len(heard) / span * 60) if span > 0 else 0
    short = len(heard) < len(want) - 3
    flag = short or extra or sm.ratio() < 0.95
    return {"script_words": len(want), "heard_words": len(heard), "ratio": round(sm.ratio(), 3), "wpm": wpm,
            "short": short, "extra_after_end": extra, "diffs": diffs, "flag": flag}


def load_script(arg, beat=None):
    if arg.endswith(".py") and os.path.exists(arg):
        spec = importlib.util.spec_from_file_location("video_script", arg)
        m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
        if beat is None:
            return " ".join(b["say"] for b in m.BEATS)
        return next(b["say"] for b in m.BEATS if b["n"] == beat)
    if os.path.exists(arg):
        return open(arg).read()
    return arg


def with_frames(words, fps):
    return [{**w, "frame": int(round(w["start"] * fps))} for w in words]


def line(name, r):
    return (f"{name:<24} {r['script_words']:4d}w script {r['heard_words']:4d}w heard  {r['ratio']:.3f}  {r['wpm']} wpm  "
            + ("REGENERATE?" if r["flag"] else "ok") + ("  extra words after the end" if r["extra_after_end"] else "")
            + (f"  {r['diffs'][:6]}" if r["diffs"] else ""))


def self_test():
    w = lambda s, t0=0.0: [{"word": x, "start": t0 + i * 0.4, "end": t0 + i * 0.4 + 0.3} for i, x in enumerate(s.split())]
    script = "Drag a row to reorder it. Then pin the column you care about."
    r = compare(script, w("Drag a row to reorder it. Then pin the column you care about."))
    assert not r["flag"] and r["ratio"] == 1.0 and r["wpm"] > 0, r
    r = compare(script, w("Drag a row to reorder it."))
    assert r["flag"] and r["short"], r
    r = compare(script, w(script + " Let's see."))
    assert r["flag"] and r["extra_after_end"], r
    r = compare(script, w("Drag a row to reorder it. Then pin the column you care a bout."))
    assert ("about", "a bout") in r["diffs"], r
    assert with_frames(w("one two", 1.0), 30)[1]["frame"] == 42
    assert load_script("just text") == "just text"
    print("whisper_check self-test ok: clean take passes, dropped sentence and extra words flagged")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("wav", nargs="?")
    ap.add_argument("script", nargs="?")
    ap.add_argument("--beat", type=int)
    ap.add_argument("--fps", type=float, default=30)
    ap.add_argument("--words", help="existing words json; skips transcription")
    ap.add_argument("--out", help="write [{word, start, end, frame}]")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if not (a.wav and a.script):
        ap.error("WAV and SCRIPT are required")
    words = json.load(open(a.words)) if a.words else transcribe(a.wav)
    r = compare(load_script(a.script, a.beat), words)
    print(line(os.path.basename(a.wav), r))
    if a.out:
        json.dump(with_frames(words, a.fps), open(a.out, "w"), indent=0)
    sys.exit(1 if r["flag"] else 0)


if __name__ == "__main__":
    main()
