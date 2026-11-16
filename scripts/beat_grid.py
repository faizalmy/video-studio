#!/usr/bin/env python3
"""Beat grid of a music bed: BPM, beat 0, bars, hits, drop and Remotion offsets, as json.

Usage:
  beat_grid.py BED.wav [-o grid.json] [--fps 30] [--percussive] [--beats-per-bar 4] [--hits 16]
  beat_grid.py --self-test

Input:  any audio file librosa can read (wav, mp3, m4a via ffmpeg).
Output: json (stdout, or -o FILE). Seconds stay floats; round to frames only in the Remotion clock.
  bpm, t0 (s, beat 0), beat_s (s per beat), residual_ms (max distance of a detected beat from the
  straight-line fit), multiple (chosen grid: 0.5x, 1x or 2x of the tracker's), candidates (all three
  with their scores), bars (bar-line times), hits ([{t, beat, k, s}], strongest kick and snare beats),
  drop ({t, beat, grid_t}), rms2s (mean RMS per 2 s), offset_frames ({fps, beat0, drop}: the Audio
  startFrom that puts beat 0 or the drop beat under frame 0).

Method (references/beat-sync.md section 1): librosa beat_track, then a least-squares line through every
beat gives the true period and phase. Half or double tempo is decided by onset strength on the beats
against between them, not by ear. Warns on stderr when the residual is over 15 ms.
"""
import argparse, json, sys

import numpy as np

HOP = 256  # ~11.6 ms at 22.05 kHz


def fit(bt):
    """Seconds per beat, time of beat 0 and max residual (ms) from a straight line through the beat times.
    When the tracker slipped phase mid-track (residual steps of over a tenth of a beat), the line is fitted to the
    longest stretch without a slip, so the slip cannot tilt the tempo."""
    i = np.round((bt - bt[0]) / np.median(np.diff(bt)))  # a missed beat must not shift every later index
    T, t0 = np.polyfit(i, bt, 1)
    res = bt - (t0 + i * T)
    if np.abs(res).max() > 0.015 and len(bt) >= 8:
        cuts = np.where(np.abs(np.diff(res)) > 0.1 * T)[0] + 1
        seg = max(np.split(np.arange(len(bt)), cuts), key=len)
        if len(seg) >= 4:
            T, t0 = np.polyfit(i[seg], bt[seg], 1)
            res = bt[seg] - (t0 + i[seg] * T)
    return float(T), float(t0), float(np.abs(res).max() * 1000)


def strength(env, sr, times, win=2):
    """Onset strength at each time (max over +-win envelope frames)."""
    out = []
    for t in times:
        f = int(round(t * sr / HOP))
        lo, hi = max(0, f - win), min(len(env), f + win + 1)
        out.append(float(env[lo:hi].max()) if hi > lo else 0.0)
    return np.array(out)


def grid(t0, P, dur):
    k = np.arange(int(np.ceil(-t0 / P)), int((dur - t0) / P) + 1)
    return k, t0 + k * P


def score(env, sr, onsets, t0, P, dur, tol=0.035):
    """match: share of grid beats with a detected onset within tol; mean_abs_ms over those; on/off: mean
    onset strength on the beats against halfway between them."""
    _, g = grid(t0, P, dur)
    g = g[(g >= 0) & (g < dur)]
    if not len(g) or not len(onsets):
        return {"bpm": 60 / P, "match": 0.0, "mean_abs_ms": None, "on_off": 0.0}
    d = np.abs(onsets[None, :] - g[:, None]).min(1)
    hit = d < tol
    mid = g + P / 2
    off = strength(env, sr, mid[mid < dur]).mean() + 1e-9  # env here is the low band
    return {"bpm": round(60 / P, 3), "match": round(float(hit.mean()), 3),
            "mean_abs_ms": round(float(d[hit].mean() * 1000), 2) if hit.any() else None,
            "on_off": round(float(strength(env, sr, g).mean() / off), 3)}


def choose(low, sr, t0, T, dur):
    """Pick 0.5x, 1x or 2x of the tracker's period from the low band (kick and snare body, not hats), and put
    beat 0 on the kicks. Returns (multiple, t0, period)."""
    k, g = grid(t0, T, dur)
    keep = (g >= 0) & (g + T / 2 < dur)
    k, g = k[keep], g[keep]
    on, mid = strength(low, sr, g), strength(low, sr, g + T / 2)
    if mid.mean() > 1.25 * on.mean():          # the tracker sat on the off-beats: move beat 0 by half a beat
        t0, on, mid = t0 + T / 2, mid, on
        k = k[: len(on)]
    if mid.mean() > 0.8 * on.mean():           # as strong between beats as on them: tracker heard half tempo
        return "2x", t0, T / 2
    even, odd = on[k % 2 == 0].mean(), on[k % 2 == 1].mean()
    if min(even, odd) < 0.5 * max(even, odd):  # every other beat is empty: tracker heard double tempo
        return "0.5x", (t0 if even >= odd else t0 + T), T * 2
    return "1x", t0, T


def band_flux(S, freqs, bands):
    m = np.zeros(S.shape[1])
    for lo, hi in bands:
        m += S[(freqs >= lo) & (freqs < hi)].sum(0)
    return np.maximum(0, np.diff(m, prepend=m[0]))


def analyse(y, sr, fps=30, percussive=False, bpb=4, nhits=16, tightness=400):
    import librosa
    dur = len(y) / sr
    yb = librosa.effects.percussive(y) if percussive else y
    env = librosa.onset.onset_strength(y=yb, sr=sr, hop_length=HOP)
    _, fr = librosa.beat.beat_track(onset_envelope=env, sr=sr, hop_length=HOP, tightness=tightness)
    bt = librosa.frames_to_time(fr, sr=sr, hop_length=HOP)
    if len(bt) < 4:
        raise SystemExit("beat_grid: fewer than 4 beats found; is this a music bed?")
    T, t0, resid = fit(bt)
    onsets = librosa.onset.onset_detect(onset_envelope=env, sr=sr, hop_length=HOP, units="time")
    S = np.abs(librosa.stft(yb, n_fft=2048, hop_length=HOP))
    freqs = librosa.fft_frequencies(sr=sr, n_fft=2048)
    low = band_flux(S, freqs, [(20, 500)])
    cands = {name: score(low, sr, onsets, t0, P, dur) for name, P in (("0.5x", 2 * T), ("1x", T), ("2x", T / 2))}
    mult, t0, P = choose(low, sr, t0, T, dur)
    bars = [round(float(t), 4) for t in np.arange(t0, dur, P * bpb)]
    k, g = grid(t0, P, dur)
    keep = (g >= 0) & (g < dur)
    k, g = k[keep], g[keep]
    hits = []
    for kind, bands in (("kick", [(40, 160)]), ("snare", [(150, 500), (1000, 3000)])):
        s = strength(band_flux(S, freqs, bands), sr, g)
        s = s / (s.max() + 1e-9)
        for j in sorted(np.argsort(-s)[:nhits]):
            hits.append({"t": round(float(g[j]), 4), "beat": int(k[j]), "k": kind, "s": round(float(s[j]), 3)})
    hits.sort(key=lambda h: (h["t"], h["k"]))
    # drop: biggest RMS step between the 2 s before and the 2 s after, away from the edges
    rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=512)[0]
    tt = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=512)
    w = int(2 * sr / 512)
    drop = None
    if len(rms) > 3 * w:
        c = np.convolve(rms, np.ones(w) / w, "valid")
        j = int(np.argmax(c[w:] - c[:-w])) + w
        dt = float(tt[j]); db = int(round((dt - t0) / P))
        drop = {"t": round(dt, 3), "beat": db, "grid_t": round(t0 + db * P, 4)}
    rms2s = [round(float(rms[(tt >= s) & (tt < s + 2)].mean()), 3) for s in range(0, max(1, int(tt[-1])), 2)]
    if resid > 15:
        print(f"beat_grid: residual {resid:.0f} ms > 15 ms; try --percussive or fit per section", file=sys.stderr)
    return {
        "bpm": round(60 / P, 4), "t0": round(t0, 4), "beat_s": round(P, 6), "residual_ms": round(resid, 1),
        "multiple": mult, "candidates": cands, "bars": bars, "hits": hits, "drop": drop, "rms2s": rms2s,
        "offset_frames": {"fps": fps, "beat0": int(round(t0 * fps)),
                          "drop": int(round(drop["grid_t"] * fps)) if drop else None},
        "duration": round(dur, 3),
    }


def synth(sr=22050, bpm=120.0, first=0.3, dur=32.0, drop_beat=32):
    """Kicks with a click on every beat, faint hats on the off-beats, a pad entering at the drop beat."""
    rng = np.random.default_rng(7)
    y = np.zeros(int(dur * sr))
    P = 60 / bpm
    n = np.arange(int(0.15 * sr)) / sr
    kick = np.sin(2 * np.pi * 60 * n) * np.exp(-n * 25)
    kick[: int(0.004 * sr)] += rng.uniform(-0.5, 0.5, int(0.004 * sr))
    hat = rng.uniform(-1, 1, int(0.015 * sr)) * np.exp(-np.arange(int(0.015 * sr)) / sr * 300) * 0.03
    k = 0
    while first + k * P < dur - 0.2:
        a = int((first + k * P) * sr)
        y[a:a + len(kick)] += kick * (1.0 if k >= drop_beat else 0.6)
        h = int((first + (k + 0.5) * P) * sr)
        y[h:h + len(hat)] += hat
        k += 1
    d = int((first + drop_beat * P) * sr)
    t = np.arange(len(y) - d) / sr
    y[d:] += 0.25 * (np.sin(2 * np.pi * 220 * t) + np.sin(2 * np.pi * 277 * t))
    return y.astype(np.float32), sr


def self_test():
    import librosa
    y, sr = synth()
    r = analyse(y, sr)
    phase = ((r["t0"] - 0.3) / 0.5) % 1
    assert abs(r["bpm"] - 120) < 0.5, r["bpm"]
    assert min(phase, 1 - phase) * 0.5 < 0.025, r["t0"]
    assert r["multiple"] == "1x", r["multiple"]
    assert r["residual_ms"] < 15, r["residual_ms"]
    assert r["drop"] and abs(r["drop"]["beat"] - (32 + round((0.3 - r["t0"]) / 0.5))) <= 1, r["drop"]
    assert r["offset_frames"]["beat0"] == round(r["t0"] * 30)
    assert {"0.5x", "1x", "2x"} <= set(r["candidates"])
    on_grid = lambda t: abs((t - r["t0"]) / r["beat_s"] - round((t - r["t0"]) / r["beat_s"])) < 1e-3
    assert any(h["k"] == "kick" for h in r["hits"]) and all(on_grid(h["t"]) for h in r["hits"]), r["hits"][:3]
    # half/double: feed the chooser a period twice too short and twice too long
    S = np.abs(librosa.stft(y, n_fft=2048, hop_length=HOP))
    low = band_flux(S, librosa.fft_frequencies(sr=sr, n_fft=2048), [(20, 500)])
    m, t0, P = choose(low, sr, r["t0"], 0.25, len(y) / sr)
    assert m == "0.5x" and abs(P - 0.5) < 1e-9, (m, P)
    m, t0, P = choose(low, sr, r["t0"], 1.0, len(y) / sr)
    assert m == "2x" and abs(P - 0.5) < 1e-9, (m, P)
    m, t0, P = choose(low, sr, r["t0"] + 0.25, 0.5, len(y) / sr)   # grid on the off-beats: moved back on the kicks
    assert m == "1x" and abs(((t0 - r["t0"]) / 0.5) % 1) < 1e-6, (m, t0)
    # a tracker slip of half a beat mid-track must not tilt the tempo
    bt = np.concatenate([1 + 0.5 * np.arange(20), 1.25 + 0.5 * np.arange(20, 30)])
    T, t0, res = fit(bt)
    assert abs(T - 0.5) < 1e-9 and abs(t0 - 1.0) < 1e-9 and res < 1e-6, (T, t0, res)
    T, t0, res = fit(np.array([1.0, 1.5, 2.0, 2.5]))
    assert abs(T - 0.5) < 1e-9 and abs(t0 - 1.0) < 1e-9 and res < 1e-6
    print(f"beat_grid self-test ok: bpm {r['bpm']}, t0 {r['t0']}s, residual {r['residual_ms']} ms, drop beat {r['drop']['beat']}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("bed", nargs="?")
    ap.add_argument("-o", "--out")
    ap.add_argument("--fps", type=float, default=30)
    ap.add_argument("--percussive", action="store_true", help="track the percussive part only (busy mixes)")
    ap.add_argument("--beats-per-bar", type=int, default=4)
    ap.add_argument("--hits", type=int, default=16, help="strongest beats kept per kind")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if not a.bed:
        ap.error("BED is required")
    import librosa
    y, sr = librosa.load(a.bed, sr=22050, mono=True)
    r = analyse(y, sr, fps=a.fps, percussive=a.percussive, bpb=a.beats_per_bar, nhits=a.hits)
    out = json.dumps(r, indent=1)
    if a.out:
        open(a.out, "w").write(out + "\n")
        print(f"{a.out}: bpm {r['bpm']} t0 {r['t0']}s residual {r['residual_ms']} ms ({r['multiple']})", file=sys.stderr)
    else:
        print(out)


if __name__ == "__main__":
    main()
