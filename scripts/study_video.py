#!/usr/bin/env python3
"""Take a reference video apart into numbers and sheets, so its format can be learned. (references/study-a-video.md)

Usage:
  study_video.py VIDEO --out DIR [--words words.json] [--language en] [--sheet-fps 2] [--no-speech]
  study_video.py --self-test

Writes to --out: sheet-N.jpg (contact sheets, seconds burned in), motion.csv (per-frame change) and study.json.
Prints:
  speech   word count, words per minute, sentences with start, end, length, and the gaps between them
  motion   possible cuts, big changes per 10 s, longest stretch with nothing moving, share of frames that move
  richness how much of the picture moves at once and how fast, how many things move, how much of it has strong color,
           how many hues at a time. Run it on the reference AND on your own render: pace alone can match while ours looks dull
  sound    loudness only
Speech uses mlx-whisper on this machine (offline after the first model download); --words takes a JSON list of
{"word","start","end"} instead. Look at every possible cut frame by frame: a very fast camera move can look the same.
"""
import argparse, json, os, re, subprocess, sys, tempfile

import cv2
import numpy as np


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=width,height,avg_frame_rate", "-of", "json", path], capture_output=True, text=True, check=True).stdout
    s = json.loads(out)["streams"][0]
    a, b = map(int, s["avg_frame_rate"].split("/"))
    return s["width"], s["height"], a / b


def small_frames(path, w, h, width=108):
    sw, sh = width, round(h * width / w / 2) * 2
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-fps_mode", "passthrough", "-vf", f"scale={sw}:{sh}:flags=area,format=gray",
                          "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    while len(b := p.stdout.read(sw * sh)) == sw * sh:
        yield np.frombuffer(b, np.uint8).reshape(sh, sw).astype(float)


def lost(a, b, t=16, pad=8):
    """Share of the textured tiles in a that are nowhere near their old place in b."""
    a, b, n, bad = a.astype(np.float32), b.astype(np.float32), 0, 0
    for y in range(0, a.shape[0] - t, t):
        for x in range(0, a.shape[1] - t, t):
            tile = a[y:y + t, x:x + t]
            if tile.std() >= 6:
                n += 1
                bad += cv2.matchTemplate(b[max(0, y - pad):y + t + pad, max(0, x - pad):x + t + pad], tile, cv2.TM_CCOEFF_NORMED).max() < .6
    return bad / n if n else 0


def motion(frames, fps):
    """Per-frame change, possible cuts, big changes and still stretches. All times in seconds."""
    F = list(frames)
    d = np.array([0.0] + [np.abs(b - a).mean() for a, b in zip(F, F[1:])])
    near = lambda i, r: d[max(0, i - r):i + r + 1]
    # a cut: one frame far above its neighbours, and much of the picture cannot be found again (works for a picture band on black bars)
    cuts = [i for i in range(1, len(d)) if d[i] > 3 * np.median(near(i, 6)) + 1.5 and lost(F[i - 1], F[i]) >= .4]
    gap = max(1, round(fps / 6))
    big = [i for i in range(1, len(d)) if d[i] > 4 and d[i] == near(i, gap).max()]
    moving, longest, run = d > .25, 0, 0
    for m in moving[1:]:
        run = 0 if m else run + 1
        longest = max(longest, run)
    return d, {"seconds": round(len(d) / fps, 2), "possible_cuts": [round(i / fps, 2) for i in cuts],
               "big_changes": [round(i / fps, 2) for i in big], "big_changes_per_10s": round(len(big) / (len(d) / fps) * 10, 1),
               "moving_share": round(float(moving.mean()), 2), "longest_still_s": round(longest / fps, 2)}


HUES = "red orange yellow lime green emerald cyan azure blue violet magenta rose".split()  # 30 degrees each, centred on 0, 30, 60...


def richness(frames):
    """Color and size of motion, from BGR pictures 0.1 s apart (270 px wide). Motion is read between 26% and 90% of the
    height, so the captions do not count as movement. Speeds are in px of a 1080 px wide frame."""
    prev, move, col = None, [], []
    for im in frames:
        h, s, v = np.moveaxis(cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(float), 2, 0)
        chroma = s / 255 * v / 255
        strong = chroma > .25
        share = np.bincount(((h[strong] * 2 + 15) // 30).astype(int) % 12, weights=chroma[strong], minlength=12) / strong.size
        col.append([strong.mean(), (share > .002).sum(), (v > 178).mean(), (v < 38).mean(), *share])
        g = cv2.cvtColor(im[int(im.shape[0] * .26):int(im.shape[0] * .9)], cv2.COLOR_BGR2GRAY)
        if prev is not None:
            flow = cv2.calcOpticalFlowFarneback(prev, g, None, .5, 3, 15, 3, 5, 1.2, 0)
            speed, lit = np.hypot(flow[..., 0], flow[..., 1]) * 1080 / im.shape[1], g > 30
            changed = (cv2.absdiff(prev, g) > 14).astype(np.uint8)
            patches = cv2.connectedComponentsWithStats(cv2.dilate(changed, np.ones((5, 5), np.uint8)))[2][1:, 4]
            move.append([changed.mean(), np.percentile(speed[lit], 90) if lit.any() else 0, (patches > 25).sum()])
        prev = g
    m, c = np.array(move), np.array(col)
    hue = c[:, 4:].sum(0)
    pct = lambda x: round(float(x) * 100, 1)
    return {"area_changing_pct": pct(m[:, 0].mean()), "fast_motion_px_per_0.1s": round(float(np.percentile(m[:, 1], 90))),
            "things_moving": round(float(m[:, 2].mean()), 1), "strong_color_pct": pct(c[:, 0].mean()), "strong_color_max_pct": pct(c[:, 0].max()),
            "hues_at_once": round(float(c[:, 1].mean()), 1), "hues_at_once_max": int(c[:, 1].max()), "bright_pct": pct(c[:, 2].mean()),
            "near_black_pct": pct(c[:, 3].mean()), "hue_mix_pct": {n: round(x / hue.sum() * 100) for n, x in zip(HUES, hue) if hue.sum() and x / hue.sum() > .02}}


def color_frames(path, w, h, width=270):
    sh = round(h * width / w / 2) * 2
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps=10,scale={width}:{sh}:flags=area,format=bgr24", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    while len(b := p.stdout.read(width * sh * 3)) == width * sh * 3:
        yield np.frombuffer(b, np.uint8).reshape(sh, width, 3)


def speech(words):
    """Sentences end at . ? ! ; gaps are the silence between them."""
    sents, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r"[.?!]['\")]*$", w["word"].strip()):
            sents.append(cur)
            cur = []
    if cur:
        sents.append(cur)
    # Whisper invents text over silence and music: nobody says 8 words a second
    fake = [s for s in sents if len(s) > 3 and len(s) / max(.01, s[-1]["end"] - s[0]["start"]) > 8]
    sents = [s for s in sents if s not in fake]
    words = [w for s in sents for w in s]
    rows = [{"start": round(s[0]["start"], 2), "end": round(s[-1]["end"], 2), "words": len(s),
             "text": " ".join(w["word"].strip() for w in s)} for s in sents]
    span = words[-1]["end"] - words[0]["start"]
    return {"words": len(words), "wpm": round(len(words) / span * 60), "words_per_sentence": round(len(words) / len(sents), 1),
            "first_word_s": round(words[0]["start"], 2), "gaps_s": [round(b["start"] - a["end"], 2) for a, b in zip(rows, rows[1:])], "sentences": rows,
            "dropped": [" ".join(w["word"].strip() for w in s) for s in fake]}


def transcribe(wav, language):
    import mlx_whisper
    r = mlx_whisper.transcribe(wav, path_or_hf_repo="mlx-community/whisper-large-v3-turbo", word_timestamps=True, language=language)
    return [{"word": w["word"], "start": float(w["start"]), "end": float(w["end"])} for s in r["segments"] for w in s["words"]]


def loudness(path):  # the original, never a mono copy: that reads 3 dB too quiet
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-vn", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    got = re.findall(r"I:\s+(-?[\d.]+) LUFS", out)
    return float(got[-1]) if got else None


def sheets(path, out, fps, cols=10, rows=4, width=216):
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={fps},scale={width}:-2", os.path.join(d, "%05d.png")], check=True)
        files = sorted(os.listdir(d))
        for k in range(0, len(files), cols * rows):
            tiles = []
            for j, f in enumerate(files[k:k + cols * rows]):
                im = cv2.imread(os.path.join(d, f))
                cv2.putText(im, f"{(k + j) / fps:.1f}", (5, 18), cv2.FONT_HERSHEY_SIMPLEX, .55, (80, 80, 255), 2)
                tiles.append(im)
            tiles += [np.zeros_like(tiles[0])] * (-len(tiles) % cols)
            cv2.imwrite(os.path.join(out, f"sheet-{k // (cols * rows)}.jpg"), np.vstack([np.hstack(tiles[i:i + cols]) for i in range(0, len(tiles), cols)]))
    return len(files)


def run(a):
    os.makedirs(a.out, exist_ok=True)
    w, h, fps = probe(a.video)
    d, res = motion(small_frames(a.video, w, h), fps)
    np.savetxt(os.path.join(a.out, "motion.csv"), d, fmt="%.2f")
    res.update(size=f"{w}x{h}", fps=round(fps, 2), richness=richness(color_frames(a.video, w, h)))
    sheets(a.video, a.out, a.sheet_fps)
    sound = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", a.video],
                           capture_output=True, text=True, check=True).stdout.strip()
    if not sound:
        print("no sound track: speech and loudness skipped")
    else:
        res["lufs"] = loudness(a.video)
    if sound and not a.no_speech:
        wav = os.path.join(a.out, "audio.wav")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", a.video, "-vn", "-ac", "1", "-ar", "16000", wav], check=True)
        words = json.load(open(a.words)) if a.words else transcribe(wav, a.language)
        res["speech"], res["word_times"] = speech(words), words
    json.dump(res, open(os.path.join(a.out, "study.json"), "w"), indent=1)
    show = {k: v for k, v in res.items() if k not in ("word_times", "speech", "big_changes", "richness")}
    print(json.dumps(show))
    print("richness:", json.dumps(res["richness"]))
    if "speech" in res:
        s = res["speech"]
        print(f"speech: {s['words']} words, {s['wpm']} wpm, {s['words_per_sentence']} words per sentence, gaps {s['gaps_s']}")
        for r in s["sentences"]:
            print(f"  {r['start']:6.2f}-{r['end']:6.2f}  {r['words']:2d}w  {r['text']}")
        if s["dropped"]:
            print("dropped as invented by Whisper:", s["dropped"])
    return res


def self_test():
    with tempfile.TemporaryDirectory() as d:
        rng = np.random.default_rng(2)
        scene = [cv2.resize(rng.integers(0, 255, (16, 9), np.uint8), (216, 384), interpolation=cv2.INTER_NEAREST) for _ in range(2)]
        for s in scene:                         # a picture band between black bars, the layout that hides cuts
            s[:96] = s[288:] = 0
        for i in range(120):                    # 2 s still, a box slides for 0.5 s, still, cut at 3 s, still
            im = scene[i >= 90].copy()
            if 60 <= i < 75:
                cv2.rectangle(im, ((i - 60) * 10, 110), ((i - 60) * 10 + 60, 220), 255, -1)
            cv2.imwrite(os.path.join(d, f"{i:04d}.png"), im)
        v = os.path.join(d, "v.mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-framerate", "30", "-i", os.path.join(d, "%04d.png"), "-c:v", "libx264", "-crf", "8", "-pix_fmt", "yuv420p", v], check=True)
        out = os.path.join(d, "out")
        r = run(argparse.Namespace(video=v, out=out, no_speech=False, sheet_fps=5, words=None, language="en"))
        assert r["possible_cuts"] == [3.0], r["possible_cuts"]
        assert 1.8 <= r["longest_still_s"] <= 2.05 and r["moving_share"] < .25, r
        assert os.path.exists(os.path.join(out, "sheet-0.jpg"))
        tone = os.path.join(d, "tone.mp4")      # the same 1 kHz tone left and right: -18 LUFS, its mono copy would read -21
        subprocess.run(["ffmpeg", "-v", "error", "-i", v, "-f", "lavfi", "-i", "sine=1000:d=4:r=48000", "-ac", "2", "-af", "pan=stereo|c0=c0|c1=c0", "-c:v", "copy", "-shortest", tone], check=True)
        r = run(argparse.Namespace(video=tone, out=out, no_speech=True, sheet_fps=5, words=None, language="en"))
        assert -18.8 < r["lufs"] < -17.3, r["lufs"]
    def toy(boxes, step):                       # squares of given colors sliding over a dark stage
        for k in range(12):
            im = np.full((480, 270, 3), 12, np.uint8)
            for j, c in enumerate(boxes):
                cv2.rectangle(im, (10 + k * step, 150 + 70 * j), (50 + k * step, 190 + 70 * j), c, -1)
            yield im
    dull, rich = richness(toy([(200, 200, 200)], 0)), richness(toy([(60, 250, 190), (40, 40, 250), (250, 160, 60)], 10))
    assert dull["area_changing_pct"] == dull["strong_color_pct"] == dull["hues_at_once"] == 0, dull
    assert rich["area_changing_pct"] > 0 and rich["things_moving"] >= 3 and rich["hues_at_once"] == 3 and 25 <= rich["fast_motion_px_per_0.1s"] <= 55, rich
    soft = richness(cv2.GaussianBlur(im, (31, 31), 0) for im in toy([(40, 40, 250)], 10))
    assert soft["hues_at_once_max"] == 1 and soft["hue_mix_pct"] == {"red": 100}, soft          # a soft red edge is still one hue
    s = speech([{"word": w, "start": i * .5, "end": i * .5 + .4} for i, w in enumerate("What is it? It is a test.".split())])
    assert s["words"] == 7 and len(s["sentences"]) == 2 and s["gaps_s"] == [.1] and s["sentences"][0]["text"] == "What is it?"
    s = speech([{"word": w, "start": 0, "end": 1} for w in ["It", "is", "real."]] + [{"word": w, "start": 2, "end": 2.2} for w in "thank you all for watching.".split()])
    assert s["words"] == 3 and len(s["dropped"]) == 1, s
    print("study_video self-test ok: cut vs move, still stretch, color and size of motion, sentences, invented text, sheet, loudness")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", nargs="?")
    ap.add_argument("--out")
    ap.add_argument("--words")
    ap.add_argument("--language", default="en")
    ap.add_argument("--sheet-fps", type=float, default=2)
    ap.add_argument("--no-speech", action="store_true")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if not (a.video and a.out):
        ap.error("VIDEO and --out are required")
    run(a)


if __name__ == "__main__":
    main()
