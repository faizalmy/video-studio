#!/usr/bin/env python3
"""How far each cut sits from the nearest audible onset, in frames. Flags anything over 1 frame (B1).

Usage:
  onset_check.py AUDIO --cuts 120,240,360 [--fps 30] [--offset 0]
  onset_check.py AUDIO --cuts cuts.json
  onset_check.py AUDIO --beats 16,32,48 --grid grid.json [--offset grid]
  onset_check.py --self-test

Inputs:
  AUDIO     a wav/mp3 or a rendered mp4 (audio is pulled out with ffmpeg)
  --cuts    film frames, comma list or a json list
  --beats   beat numbers, turned into film frames with the grid json from beat_grid.py
            (frame = round(n * beat_s * fps); the bed starts on beat 0)
  --offset  seconds into AUDIO where film frame 0 sits. 0 for a render. For the raw bed use the grid's t0,
            or pass the word "grid" to read it from --grid.
Output: one line per cut (frame, nearest onset frame, error in frames, flag), the median error (a constant
offset is the encoder, see beat-sync.md section 5), optional --json FILE. Exit 1 if any cut is off > 1 frame.

Onsets: librosa onset detection at ~5 ms hop, each one refined to the first sample that reaches half the
local peak, so the error is not limited by the analysis hop.
"""
import argparse, json, subprocess, sys

import numpy as np

SR, HOP = 48000, 240  # 5 ms


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def onsets(a):
    import librosa
    env = librosa.onset.onset_strength(y=a, sr=SR, hop_length=HOP)
    fr = librosa.onset.onset_detect(onset_envelope=env, sr=SR, hop_length=HOP, backtrack=False)
    out, mag = [], np.abs(a)
    for t in librosa.frames_to_time(fr, sr=SR, hop_length=HOP):
        lo, hi = max(0, int((t - 0.03) * SR)), min(len(a), int((t + 0.03) * SR))
        if hi <= lo:
            continue
        seg = mag[lo:hi]
        j = int(np.argmax(seg >= 0.5 * seg.max()))
        out.append((lo + j) / SR)
    keep = []
    for t in sorted(out):                 # one onset per 100 ms: a decaying hit can trigger twice
        if not keep or t - keep[-1] > 0.1:
            keep.append(t)
    return np.round(np.array(keep), 5)


def check(cut_frames, ons, fps, offset=0.0, window=0.25):
    rows = []
    for f in cut_frames:
        t = f / fps + offset
        if not len(ons):
            rows.append({"cut": f, "onset": None, "err": None, "flag": True}); continue
        o = float(ons[np.argmin(np.abs(ons - t))])
        if abs(o - t) > window:
            rows.append({"cut": f, "onset": None, "err": None, "flag": True}); continue
        err = (o - t) * fps
        rows.append({"cut": f, "onset": round((o - offset) * fps, 2), "err": round(err, 2), "flag": abs(err) > 1})
    return rows


def frames_from(a, grid):
    if a.cuts:
        v = json.load(open(a.cuts)) if a.cuts.endswith(".json") else [float(x) for x in a.cuts.split(",")]
        return [int(round(x)) for x in v]
    if not grid:
        raise SystemExit("--beats needs --grid")
    return [int(round(float(n) * grid["beat_s"] * a.fps)) for n in a.beats.split(",")]


def report(rows):
    for r in rows:
        if r["err"] is None:
            print(f"cut {r['cut']:>6}  no onset within 0.25 s   FLAG")
        else:
            print(f"cut {r['cut']:>6}  onset {r['onset']:>8.2f}  err {r['err']:+6.2f} f" + ("   FLAG" if r["flag"] else ""))
    errs = [r["err"] for r in rows if r["err"] is not None]
    if errs:
        print(f"median err {np.median(errs):+.2f} f; {sum(r['flag'] for r in rows)} of {len(rows)} flagged"
              + ("  (all off by about the same: measure the encoder offset)" if len(errs) > 2 and np.std(errs) < 0.3 and abs(np.median(errs)) > 0.5 else ""))


def self_test():
    fps, rng = 60, np.random.default_rng(3)
    a = np.zeros(SR * 6, np.float32)
    n = np.arange(int(0.08 * SR)) / SR
    hit = (np.sin(2 * np.pi * 180 * n) * np.exp(-n * 40) + rng.uniform(-0.3, 0.3, len(n)) * np.exp(-n * 200)).astype(np.float32)
    times = [0.5, 1.25, 2.0, 3.1, 4.4]
    for t in times:
        i = int(t * SR); a[i:i + len(hit)] += hit
    ons = onsets(a)
    assert len(ons) == len(times), ons
    cuts = [round(t * fps) for t in times]       # on the hits
    cuts[3] += 3                                 # one cut 3 frames late
    rows = check(cuts, ons, fps)
    ok = [r for k, r in enumerate(rows) if k != 3]
    assert all(abs(r["err"]) < 0.3 for r in ok), rows
    assert rows[3]["flag"] and abs(rows[3]["err"] + 3) < 0.3, rows[3]
    assert not any(r["flag"] for r in ok)
    # offset: the same hits 0.4 s into a longer file, film frame 0 at 0.4 s
    b = np.concatenate([np.zeros(int(0.4 * SR), np.float32), a])
    rows = check([round(t * fps) for t in times], onsets(b), fps, offset=0.4)
    assert not any(r["flag"] for r in rows), rows
    # beats -> frames
    ns = argparse.Namespace(cuts=None, beats="0,4,8.5", fps=30)
    assert frames_from(ns, {"beat_s": 0.5}) == [0, 60, 128]
    print("onset_check self-test ok: on-beat cuts within 0.3 f at 60 fps, a 3-frame miss flagged")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("audio", nargs="?")
    g = ap.add_mutually_exclusive_group()
    g.add_argument("--cuts")
    g.add_argument("--beats")
    ap.add_argument("--grid")
    ap.add_argument("--fps", type=float)
    ap.add_argument("--offset", default="0")
    ap.add_argument("--json")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if not a.audio or not (a.cuts or a.beats):
        ap.error("AUDIO and --cuts or --beats are required")
    grid = json.load(open(a.grid)) if a.grid else None
    a.fps = a.fps or (grid or {}).get("offset_frames", {}).get("fps") or 30
    offset = float(grid["t0"]) if a.offset == "grid" and grid else float(a.offset)
    rows = check(frames_from(a, grid), onsets(load(a.audio)), a.fps, offset)
    report(rows)
    if a.json:
        json.dump(rows, open(a.json, "w"), indent=1)
    sys.exit(1 if any(r["flag"] for r in rows) else 0)


if __name__ == "__main__":
    main()
