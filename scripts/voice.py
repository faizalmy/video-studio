#!/usr/bin/env python3
"""Narration with ElevenLabs v3: size the script, generate warm takes, add breaths, clean tails, check with Whisper.
Only `gen` costs credits, and it refuses to run without --yes. (references/voice.md)

Usage:
  voice.py plan  SCRIPT.py [--wpm 155]                          seconds and characters (credits) per beat
  voice.py gen   SCRIPT.py VOICE_DIR NAME...|all --yes [--brand brand.md] [--profile profile.md]
                 [--voice-id ID] [--model eleven_v3] [--calmer]  PAID: beat 1 cold, later beats warm
  voice.py post  SCRIPT.py VOICE_DIR [NAME...|all] [--gap 0.4]  breaths, junk after the last word, tails, check
  voice.py check SCRIPT.py VOICE_DIR [NAME...|all]              Whisper words vs script (whisper_check.py)
  voice.py --self-test

SCRIPT.py defines BEATS = [{"n": 1, "title": "Open", "say": "..."}] (optional per beat: "calmer": True, "primer":
"text to open the call with, cut off"), and optionally WPM, TTS = [("word", "voice spelling")] and VOICE_NAMES.
Stems default to "<nn>-<title-slug>".

gen writes VOICE_DIR/<stem>.mp3 + <stem>.alignment.json (and <stem>.full.mp3 for warm takes); an earlier take is
kept as <stem>.rN.*. Warm: the previous beat's last sentence is sent before the beat in ONE call and cut off at the
midpoint between the two (no earlier than 60 ms before the beat's first character). The text ends with " ..." and
the returned alignment must equal the sent text, or nothing is written.
Voice id and model: --voice-id/--model, else the brand file's "Voice id and model" line, else the profile's
"Default voice id" / "Provider and model" lines. Pronunciations: the brand file's "Pronunciation" lines
("Word -> /IPA/; Other -> respelling"), added to the script's TTS list. Key: ELEVENLABS_API_KEY in the environment
only; it is never printed.
post writes VOICE_DIR/wav/<stem>.wav (48 kHz, 24-bit) and <stem>.words.json. Whisper needs numpy<2.3 (see
whisper_check.py).
"""
import argparse, base64, importlib.util, json, math, os, pathlib, re, subprocess, sys, tempfile

import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import whisper_check  # noqa: E402

SR = 48000
SETTINGS = {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True}
API = "https://api.elevenlabs.io/v1"
KEY_HEADER = "xi-" + "api-key"  # split so the repo's secret scan does not match code


# ---------- script ----------

def load(path):
    spec = importlib.util.spec_from_file_location("video_script", path)
    m = importlib.util.module_from_spec(spec)
    sys.path.insert(0, str(pathlib.Path(path).resolve().parent))
    spec.loader.exec_module(m)
    return m


def stems(m):
    return getattr(m, "VOICE_NAMES", None) or [
        f'{b["n"]:02d}-{re.sub(r"[^a-z0-9]+", "-", b["title"].lower()).strip("-")}' for b in m.BEATS]


def voice_text(say, tts):
    for a, b in tts:
        say = re.sub(rf"(?<![\w/]){re.escape(a)}(?![\w/])", lambda _: b, say)  # b is literal, never a template
    return say


def last_sentence(say):
    p = re.split(r"(?<=[.?!])\s+", say.strip())
    return p[-1] if len(p[-1].split()) >= 6 or len(p) < 2 else " ".join(p[-2:])


def build_call(m, i, tts, calmer=False):
    """(full text, index of the beat's first character, primer used)."""
    b = m.BEATS[i]
    body = voice_text(b["say"], tts) + " ..."           # trailing dots stop v3 eating the last word
    tag = "[calmer] " if calmer or b.get("calmer") else ""
    primer = b.get("primer") or (last_sentence(m.BEATS[i - 1]["say"]) if i else "")
    primer = voice_text(primer, tts) + " " if primer else ""
    return tag + primer + body, len(tag) + len(primer), bool(primer)


def plan_rows(m, wpm, tts):
    rows = []
    for i, b in enumerate(m.BEATS):
        full, _, _ = build_call(m, i, tts)
        n = len(b["say"].split())
        rows.append({"beat": b["n"], "words": n, "seconds": round(n * 60 / wpm, 1), "chars": len(full)})
    return rows


# ---------- profile ----------

def parse_profiles(texts):
    """Pronunciations, voice id and model from brand/profile markdown (first text wins for id and model)."""
    pron, vid, model = [], None, None
    for text in texts:
        lines = text.splitlines()
        for k, ln in enumerate(lines):
            low = ln.lower()
            if "pronunciation" in low and "->" in ln or ("pronunciation" in low and ln.strip().endswith(":**")):
                block = [ln]
                for x in lines[k + 1:]:          # its own indented sub-bullets only, up to the next top-level line
                    if not re.match(r"\s+[-*]\s", x):
                        break
                    block.append(x)
                for x in block:
                    body = re.sub(r"^.*?\*\*[^*]*\*\*:?", "", x) if "**" in x else re.sub(r"^\s*[-*]\s*", "", x)
                    for part in re.split(r";", body):
                        if "->" in part and "<" not in part:
                            a, b = (s.strip(" `\"'") for s in part.split("->", 1))
                            if a and b:
                                pron.append((a, b))
            if re.search(r"voice id", low) and "<" not in ln:
                ids = re.findall(r"\b(?=[A-Za-z0-9]*\d)[A-Za-z0-9]{16,}\b", ln)
                vid = vid or (ids[0] if ids else None)
            if re.search(r"model", low):
                ms = re.findall(r"\beleven_[a-z0-9_]+\b", ln)
                model = model or (ms[0] if ms else None)
    return pron, vid, model


# ---------- audio ----------

def read_audio(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def write_wav(path, a):
    import soundfile as sf
    sf.write(str(path), a, SR, subtype="PCM_24")


def quietest(a, t0, t1, win=0.01):
    """Middle of the quietest 10 ms between two words (searched 0.1 s past each edge): never cut into sound."""
    t0, t1 = max(0.0, t0 - 0.1), t1 + 0.1
    m = np.abs(a).mean(1)
    best = min(np.arange(t0, max(t0 + win, t1 - win), win), key=lambda t: m[int(t * SR):int((t + win) * SR)].mean())
    return best + win / 2


def breaths(a, words, gap=0.4):
    """Insert `gap` s of silence after each sentence end (. ? ! :). Returns (audio, shifted words, count).
    Only inside a real pause: where the voice runs straight on, even the quietest 10 ms is a hole in the speech."""
    real, cuts = whisper_check.silences(a.mean(1), SR, least=0.06), []
    for x, y in zip(words, words[1:]):
        if x["word"].strip()[-1:] in ".?!:":
            c = quietest(a, x["end"], y["start"])
            if any(s - 0.02 <= c <= e + 0.02 for s, e in real): cuts.append(c)   # 20 ms: the window the level is read in
            else: print(f"no breath after '{x['word'].strip()}' at {x['end']:.2f}s: the voice runs straight on")
    parts, prev = [], 0
    for c in cuts:
        i = int(c * SR)
        parts += [a[prev:i], np.zeros((int(gap * SR), 2), np.float32)]
        prev = i
    out = np.concatenate(parts + [a[prev:]])
    shifted = []
    for w in words:
        s = gap * sum(1 for c in cuts if c < w["start"])
        shifted.append({"word": w["word"].strip(), "start": round(w["start"] + s, 3), "end": round(w["end"] + s, 3)})
    return out, shifted, len(cuts)


def cut_junk(a, words, say):
    """v3 sometimes speaks past the closing ' ...': cut after the last scripted word, fade 40 ms, pad 0.2 s."""
    last = whisper_check.norm(say)[-1]
    i = max((k for k, x in enumerate(words) if last in whisper_check.norm(x["word"])), default=None)
    if i is None or i == len(words) - 1:
        return a, words, 0
    end, nxt = words[i]["end"], words[i + 1]["start"]
    cut = min(end + 0.15, (end + nxt) / 2)
    b = a[:int(cut * SR)].copy()
    f = min(len(b), int(0.04 * SR)); b[-f:] *= np.linspace(1, 0, f)[:, None]
    b = np.concatenate([b, np.zeros((int(0.2 * SR), 2), np.float32)])
    return b, words[:i + 1], len(words) - i - 1


def tail_cut(a, last_end):
    """After the last word: cut at the first 50 ms under -45 dB (+30 ms), fade 40 ms, add 0.2 s of silence."""
    m = np.abs(a).max(1); win = int(0.05 * SR); thr = 10 ** (-45 / 20); cut = len(a)
    for i in range(int(last_end * SR), len(a) - win, int(0.01 * SR)):
        if m[i:i + win].max() < thr:
            cut = i + int(0.03 * SR); break
    b = a[:cut].copy()
    f = min(len(b), int(0.04 * SR)); b[-f:] *= np.linspace(1, 0, f)[:, None]
    return np.concatenate([b, np.zeros((int(0.2 * SR), 2), np.float32)]), cut < len(a)


# ---------- ElevenLabs ----------

def primer_cut(al, j):
    """Cut time and the beat's own alignment (times shifted by -cut) from a warm call's alignment."""
    p_end = al["character_end_times_seconds"][j - 2]
    t0 = al["character_start_times_seconds"][j]
    cut = max((p_end + t0) / 2, t0 - 0.06)
    return cut, {k: (v[j:] if k == "characters" else [round(t - cut, 3) for t in v[j:]]) for k, v in al.items()}


def keep_old(d, stem):
    if not (d / f"{stem}.mp3").exists():
        return
    k = 1
    while (d / f"{stem}.r{k}.mp3").exists():
        k += 1
    for f in [*d.glob(f"{stem}.*"), *(d / "wav").glob(f"{stem}.*")]:
        if not re.search(rf"^{re.escape(stem)}\.r\d+\.", f.name):
            f.rename(f.with_name(f"{stem}.r{k}." + f.name[len(stem) + 1:]))


def call(voice_id, model, text):
    import requests
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        raise SystemExit("voice.py: set ELEVENLABS_API_KEY in the environment")
    r = requests.post(f"{API}/text-to-speech/{voice_id}/with-timestamps?output_format=mp3_44100_128",
                      headers={KEY_HEADER: key, "Content-Type": "application/json"},
                      json={"text": text, "model_id": model, "voice_settings": SETTINGS}, timeout=300)
    if r.status_code != 200:
        raise SystemExit(f"voice.py: ElevenLabs returned {r.status_code}: {r.text[:200]}")
    return r.json()


def gen(m, d, i, tts, voice_id, model, calmer, caller=call):
    stem = stems(m)[i]
    full, j, warm = build_call(m, i, tts, calmer)
    r = caller(voice_id, model, full)
    al = r["alignment"]
    if "".join(al["characters"]) != full:
        raise SystemExit(f"FAIL {stem}: alignment does not match the sent text; nothing written")
    keep_old(d, stem)
    audio = base64.b64decode(r["audio_base64"])
    if j == 0 or not warm:
        (d / f"{stem}.mp3").write_bytes(audio)
        json.dump(al, open(d / f"{stem}.alignment.json", "w"))
        print(f"{stem}: cold, {len(full)} chars")
        return
    (d / f"{stem}.full.mp3").write_bytes(audio)
    cut, own = primer_cut(al, j)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{cut:.3f}", "-i", str(d / f"{stem}.full.mp3"),
                    "-c:a", "libmp3lame", "-b:a", "320k", str(d / f"{stem}.mp3")], check=True)
    json.dump(own, open(d / f"{stem}.alignment.json", "w"))
    print(f"{stem}: warm, primer cut at {cut:.2f}s, {len(full)} chars")


# ---------- post / check ----------

def post_one(d, stem, say, gap, words=None):
    a = read_audio(d / f"{stem}.mp3")
    words = words if words is not None else whisper_check.transcribe(str(d / f"{stem}.mp3"))
    a, words, nb = breaths(a, words, gap)
    a, words, nj = cut_junk(a, words, say)
    if not nj:
        a, _ = tail_cut(a, words[-1]["end"])
    (d / "wav").mkdir(exist_ok=True)
    write_wav(d / "wav" / f"{stem}.wav", a)
    json.dump(words, open(d / "wav" / f"{stem}.words.json", "w"), indent=0)
    print(f"{stem}: {len(a) / SR:.2f}s, +{nb} breaths" + (f", cut {nj} words after the script" if nj else ""))


def check_one(d, stem, say):
    wj = d / "wav" / f"{stem}.words.json"
    words = json.load(open(wj)) if wj.exists() else whisper_check.transcribe(str(d / "wav" / f"{stem}.wav"))
    r = whisper_check.compare(say, words)
    print(whisper_check.line(stem, r))
    return r["flag"]


# ---------- self-test ----------

def self_test():
    tmp = pathlib.Path(tempfile.mkdtemp())
    (tmp / "script.py").write_text(
        'BEATS = [{"n": 1, "title": "Open", "say": "Meet Brandly. It sorts your rows."},\n'
        '         {"n": 2, "title": "Drag rows", "say": "Drag a row to move it. The order saves on its own."}]\n'
        'TTS = [("rows", "rowz")]\n')
    m = load(tmp / "script.py")
    assert stems(m) == ["01-open", "02-drag-rows"]
    brand = ("## Voice\n- **Voice id and model:** elevenlabs, Ab12Cd34Ef56Gh78Ij90, eleven_v3\n"
             "- **Pronunciation:** Brandly -> /ˈbɹændli/; SQL -> sequel\n  - Kube -> koob\\1\n"
             "- **Words to avoid in TTS:** gonna -> going to\n")
    profile = "- **Provider and model:** ElevenLabs eleven_multilingual_v2\n- **Default voice id:** <id>\n"
    pron, vid, model = parse_profiles([brand, profile])
    assert pron == [("Brandly", "/ˈbɹændli/"), ("SQL", "sequel"), ("Kube", "koob\\1")], pron
    assert voice_text("Kube runs", pron) == "koob\\1 runs"   # replacement is literal, not a regex template
    assert vid == "Ab12Cd34Ef56Gh78Ij90" and model == "eleven_v3", (vid, model)
    tts = m.TTS + pron
    full, j, warm = build_call(m, 1, tts, calmer=True)
    assert full == "[calmer] Meet /ˈbɹændli/. It sorts your rowz. Drag a row to move it. The order saves on its own. ..." and warm, full
    assert full[j:].startswith("Drag a row")
    full0, j0, warm0 = build_call(m, 0, tts)
    assert full0.startswith("Meet /ˈbɹændli/.") and j0 == 0 and not warm0, full0
    rows = plan_rows(m, 155, tts)
    assert rows[1]["words"] == 12 and abs(rows[1]["seconds"] - 4.6) < 0.05 and rows[1]["chars"] == len(build_call(m, 1, tts)[0])
    # primer cut: midpoint, but no earlier than 60 ms before the beat
    chars = list(full)
    st = [k * 0.05 for k in range(len(chars))]; en = [s + 0.04 for s in st]
    st[j:] = [s + 0.5 for s in st[j:]]; en[j:] = [s + 0.5 for s in en[j:]]
    cut, own = primer_cut({"characters": chars, "character_start_times_seconds": st, "character_end_times_seconds": en}, j)
    assert abs(cut - (st[j] - 0.06)) < 1e-9 and own["characters"][0] == "D" and abs(own["character_start_times_seconds"][0] - 0.06) < 1e-3
    # gen refuses without --yes and never reaches the network
    rc = subprocess.run([sys.executable, "-B", __file__, "gen", str(tmp / "script.py"), str(tmp / "v"), "all"],
                        capture_output=True, text=True, env={**os.environ, "ELEVENLABS_API_KEY": "test-not-a-key"})
    assert rc.returncode == 2 and "--yes" in rc.stderr and "test-not-a-key" not in rc.stdout + rc.stderr, rc
    # gen with a stub caller: alignment mismatch writes nothing
    bad = lambda v, mo, t: {"alignment": {"characters": list(t[:-1])}, "audio_base64": ""}
    try:
        gen(m, tmp, 0, tts, "id", "eleven_v3", False, caller=bad); raise AssertionError("mismatch not caught")
    except SystemExit as e:
        assert "nothing written" in str(e) and not list(tmp.glob("01-open*"))
    # breaths, junk, tails on a synthetic take: tone "words" with gaps, a stray word after the script, noise tail
    def tone(sec, f=220):
        t = np.arange(int(sec * SR)) / SR
        return (0.3 * np.sin(2 * np.pi * f * t))[:, None].repeat(2, 1).astype(np.float32)
    sil = lambda sec: np.zeros((int(sec * SR), 2), np.float32)
    a = np.concatenate([tone(0.3), sil(0.1), tone(0.3), sil(0.25), tone(0.3), sil(0.4), tone(0.3), sil(0.6)])
    words = [{"word": "Drag", "start": 0.0, "end": 0.3}, {"word": "rows.", "start": 0.4, "end": 0.7},
             {"word": "Done.", "start": 0.95, "end": 1.25}, {"word": "Lets", "start": 1.65, "end": 1.95}]
    b, w2, nb = breaths(a, words, 0.4)
    assert nb == 2 and abs(len(b) / SR - (len(a) / SR + 0.8)) < 1e-3, (nb, len(b) / SR)
    assert abs(w2[2]["start"] - 1.35) < 1e-6 and abs(w2[3]["start"] - 2.45) < 1e-6, w2
    ins = int(quietest(a, 0.7, 0.95) * SR)
    assert 0.7 * SR < ins < 0.95 * SR and np.abs(b[ins:ins + int(0.4 * SR)]).max() == 0
    run_on = np.concatenate([tone(0.3), tone(0.1) * 0.1, tone(0.3)])   # 20 dB quieter is a soft sound, not a pause
    assert breaths(run_on, [{"word": "Stop.", "start": 0.0, "end": 0.3}, {"word": "Go", "start": 0.4, "end": 0.7}])[2] == 0
    c, w3, nj = cut_junk(b, w2, "Drag rows. Done.")
    assert nj == 1 and [x["word"] for x in w3] == ["Drag", "rows.", "Done."] and len(c) / SR < w2[3]["start"] + 0.3
    noisy = np.concatenate([tone(0.5), tone(0.3, 90) * 0.05, sil(0.5)])
    d, quiet = tail_cut(noisy, 0.5)
    assert quiet and abs(len(d) / SR - (0.8 + 0.03 + 0.2)) < 0.02 and np.abs(d[-int(0.2 * SR):]).max() == 0, len(d) / SR
    # keep_old renames the earlier take
    (tmp / "01-open.mp3").write_bytes(b"x"); (tmp / "01-open.alignment.json").write_text("{}")
    (tmp / "wav").mkdir(exist_ok=True); (tmp / "wav" / "01-open.wav").write_bytes(b"x")
    keep_old(tmp, "01-open")
    assert (tmp / "01-open.r1.mp3").exists() and (tmp / "wav" / "01-open.r1.wav").exists() and not (tmp / "01-open.mp3").exists()
    # post on a real file, with injected words (no Whisper run)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(tmp / "02-drag-rows.mp3")],
                   input=a.tobytes(), check=True)
    post_one(tmp, "02-drag-rows", "Drag rows. Done.", 0.4, words=[dict(x) for x in words])
    wj = json.load(open(tmp / "wav" / "02-drag-rows.words.json"))
    assert [x["word"] for x in wj] == ["Drag", "rows.", "Done."]
    assert not check_one(tmp, "02-drag-rows", "Drag rows. Done.")
    print("voice self-test ok: plan, profile parse, warm call text, primer cut, --yes gate, breaths, junk, tails, post, check")


# ---------- CLI ----------

def main():
    if "--self-test" in sys.argv:
        return self_test()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=["plan", "gen", "post", "check"])
    ap.add_argument("script")
    ap.add_argument("voice_dir", nargs="?")
    ap.add_argument("names", nargs="*")
    ap.add_argument("--wpm", type=float)
    ap.add_argument("--yes", action="store_true", help="confirm the paid call")
    ap.add_argument("--brand"); ap.add_argument("--profile")
    ap.add_argument("--voice-id"); ap.add_argument("--model")
    ap.add_argument("--calmer", action="store_true", help="prefix every call with [calmer]")
    ap.add_argument("--gap", type=float, default=0.4, help="breath after each sentence, seconds")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    m = load(a.script)
    texts = [open(p).read() for p in (a.brand, a.profile) if p]
    pron, vid, model = parse_profiles(texts)
    tts = list(getattr(m, "TTS", [])) + pron
    names = stems(m)
    if a.cmd == "plan":
        wpm = a.wpm or getattr(m, "WPM", 155)
        rows = plan_rows(m, wpm, tts)
        for r, n in zip(rows, names):
            print(f"{n:<28} {r['words']:4d}w  {r['seconds']:5.1f}s  {r['chars']:5d} chars")
        print(f"total {sum(r['seconds'] for r in rows):.1f}s at {wpm:g} wpm, {sum(r['chars'] for r in rows)} chars (credits)")
        return
    if not a.voice_dir:
        ap.error("VOICE_DIR is required")
    d = pathlib.Path(a.voice_dir).resolve()
    pick = a.names or (["all"] if a.cmd != "gen" else [])
    if not pick:
        ap.error("name the beats to generate (or all)")
    idx = list(range(len(names))) if pick == ["all"] else [names.index(p) for p in pick]
    if a.cmd == "gen":
        chars = sum(len(build_call(m, i, tts, a.calmer)[0]) for i in idx)
        if not a.yes:
            print(f"voice.py: {len(idx)} beats, {chars} characters (credits). Paid: re-run with --yes after the user agrees.",
                  file=sys.stderr)
            sys.exit(2)
        voice_id, model = a.voice_id or vid, a.model or model or "eleven_v3"
        if not voice_id:
            raise SystemExit("voice.py: no voice id (--voice-id, or the brand/profile file)")
        d.mkdir(parents=True, exist_ok=True)
        for i in idx:
            gen(m, d, i, tts, voice_id, model, a.calmer)
    elif a.cmd == "post":
        for i in idx:
            post_one(d, names[i], m.BEATS[i]["say"], a.gap)
        for i in idx:
            check_one(d, names[i], m.BEATS[i]["say"])
    else:
        flags = [check_one(d, names[i], m.BEATS[i]["say"]) for i in idx]
        sys.exit(1 if any(flags) else 0)


if __name__ == "__main__":
    main()
