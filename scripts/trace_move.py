#!/usr/bin/env python3
"""Measure how one thing moves in a video, then name its speed curve. (references/study-a-video.md, "What to pull out")

Usage:
  trace_move.py track VIDEO --box X0,Y0,X1,Y1 --from N --to M [--grow 0.1] [--pad 90] [--min-match 0.55] [--out track.json]
  trace_move.py ease track.json --key x|y|scale [--from A --to B] [--log]
  trace_move.py ease --values "426:12.5,432:60.0,438:80.7"
  trace_move.py --self-test

Frames count from 1, as in references/reference-match.md.
track  cuts the box out of frame N and finds it again in every frame up to M, at sizes around the last size found.
       Writes {frame: [x, y, scale, match]}: centre in px, size against frame N, match 0-1, null where it was lost.
       It follows a thing that moves and grows or shrinks. It loses a thing that turns, blurs hard or changes look:
       read the match column, cut a new box from a later frame and track again from there.
ease   fits about 20 standard curves (power, expo, sine, CSS and common cubic beziers), each with its own start frame,
       length, start value and end value, and prints the best four with the error as a share of the distance moved.
       Judge by the gap to the runner-up, not by a cut-off: several wrong curves can score under 1%. A winner many
       times better than the next names the curve; a close cluster names only the family ("eases in and out").
       Take timing from position: size is searched in steps of a few per cent, so a scale fit moves start and length.
       Use --log for anything that zooms or scales: the eye reads size changes as ratios.
       Include still frames before and after the move. Without them a fast-out curve (expo) slides its start freely.
"""
import argparse, json, os, subprocess, sys, tempfile

import numpy as np


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                          "-of", "json", path], capture_output=True, text=True, check=True).stdout
    s = json.loads(out)["streams"][0]
    return s["width"], s["height"]


def frames(path, first, last):
    """Grey frames first..last (counted from 1), one at a time, as (number, array)."""
    w, h = probe(path)
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-vf", f"select='between(n,{first - 1},{last - 1})',format=gray",
                          "-fps_mode", "passthrough", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    n = first
    while len(b := p.stdout.read(w * h)) == w * h:
        yield n, np.frombuffer(b, np.uint8).reshape(h, w)
        n += 1
    p.stdout.close(); p.wait()


def track(path, box, first, last, grow=0.1, steps=13, pad=90, min_match=0.55):
    import cv2
    x0, y0, x1, y1 = box
    cx, cy, s, vx, vy, out, T = (x0 + x1) / 2, (y0 + y1) / 2, 1.0, 0.0, 0.0, {}, None
    for i, f in frames(path, first, last):
        if T is None:
            T = f[y0:y1, x0:x1].astype(np.float32)
        f, best = f.astype(np.float32), (-1,)
        for q in np.linspace(s * (1 - grow), s * (1 + grow), steps):
            t = cv2.resize(T, None, fx=q, fy=q, interpolation=cv2.INTER_AREA if q < 1 else cv2.INTER_CUBIC)
            h, w = t.shape
            X0, Y0 = int(max(0, cx + vx - w / 2 - pad)), int(max(0, cy + vy - h / 2 - pad))
            R = f[Y0:int(cy + vy + h / 2 + pad), X0:int(cx + vx + w / 2 + pad)]
            if R.shape[0] <= h or R.shape[1] <= w:
                continue
            m = cv2.matchTemplate(R, t, cv2.TM_CCOEFF_NORMED)
            _, v, _, (px, py) = cv2.minMaxLoc(m)
            if v > best[0]:
                dx = dy = 0.0  # sub-pixel: a parabola through the peak and its two neighbours
                if 0 < px < m.shape[1] - 1 and 0 < py < m.shape[0] - 1:
                    a, b, c = m[py, px - 1:px + 2]; dx = (a - c) / (2 * (a - 2 * b + c) + 1e-9)
                    a, b, c = m[py - 1:py + 2, px]; dy = (a - c) / (2 * (a - 2 * b + c) + 1e-9)
                best = (v, X0 + px + dx + w / 2, Y0 + py + dy + h / 2, q)
        if best[0] < min_match:
            out[i] = None
            continue
        v, x, y, q = best
        vx, vy, cx, cy, s = x - cx, y - cy, x, y, q
        out[i] = [round(float(x), 1), round(float(y), 1), round(float(q), 3), round(float(v), 2)]
    return out


def _bez(x1, y1, x2, y2):
    def f(x):
        x = np.clip(np.asarray(x, float), 0, 1); lo, hi = np.zeros_like(x), np.ones_like(x)
        for _ in range(40):
            t = (lo + hi) / 2; v = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t * t * x2 + t ** 3
            lo, hi = np.where(v < x, t, lo), np.where(v < x, hi, t)
        return 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t * t * y2 + t ** 3
    return f


c = lambda x: np.clip(x, 0, 1)
CURVES = {
    "linear": c, "inQuad": lambda x: c(x) ** 2, "inCubic": lambda x: c(x) ** 3, "inQuart": lambda x: c(x) ** 4,
    "inExpo": lambda x: np.where(c(x) <= 0, 0, 2 ** (10 * c(x) - 10)),
    "outQuad": lambda x: 1 - (1 - c(x)) ** 2, "outCubic": lambda x: 1 - (1 - c(x)) ** 3, "outQuart": lambda x: 1 - (1 - c(x)) ** 4,
    "outQuint": lambda x: 1 - (1 - c(x)) ** 5, "outExpo": lambda x: np.where(c(x) >= 1, 1, 1 - 2 ** (-10 * c(x))),
    "inOutSine": lambda x: (1 - np.cos(np.pi * c(x))) / 2, "smoothstep": lambda x: c(x) ** 2 * (3 - 2 * c(x)),
    "inOutQuad": lambda x: np.where(c(x) < .5, 2 * c(x) ** 2, 1 - (2 - 2 * c(x)) ** 2 / 2),
    "inOutCubic": lambda x: np.where(c(x) < .5, 4 * c(x) ** 3, 1 - (2 - 2 * c(x)) ** 3 / 2),
    "inOutQuart": lambda x: np.where(c(x) < .5, 8 * c(x) ** 4, 1 - (2 - 2 * c(x)) ** 4 / 2),
    "inOutQuint": lambda x: np.where(c(x) < .5, 16 * c(x) ** 5, 1 - (2 - 2 * c(x)) ** 5 / 2),
    "css ease": _bez(.25, .1, .25, 1), "css ease-in-out": _bez(.42, 0, .58, 1),
    "bezier(.65,0,.35,1)": _bez(.65, 0, .35, 1), "bezier(.76,0,.24,1)": _bez(.76, 0, .24, 1),
    "bezier(.16,1,.3,1)": _bez(.16, 1, .3, 1), "bezier(.22,1,.36,1)": _bez(.22, 1, .36, 1), "bezier(.4,0,.2,1)": _bez(.4, 0, .2, 1),
}


def ease(f, y, top=4):
    """Best curves for samples y at frames f: [(error share, name, start, length, from, to)]."""
    from scipy.optimize import least_squares
    f, y = np.asarray(f, float), np.asarray(y, float)
    span, rng, R = f[-1] - f[0], max(np.ptp(y), 1e-9), []
    for name, e in CURVES.items():
        best = None
        for d0 in sorted({max(2.0, span * k) for k in (.25, .5, .8)} | {12.0, 24.0, 36.0}):
            for s0 in (f[0] - 1, f[0], f[0] + span * .2):
                g = lambda v: v[2] + (v[3] - v[2]) * e((f - v[0]) / max(v[1], 1)) - y
                r = least_squares(g, [s0, d0, y[0], y[-1]], x_scale=[1, 5, rng / 10, rng / 10])
                err = float(np.sqrt((r.fun ** 2).mean()) / rng)
                if best is None or err < best[0]:
                    best = (err, name, *map(float, r.x))
        R.append(best)
    return sorted(R)[:top]


def show(rows, log=False):
    for err, name, s, d, a, b in rows:
        a, b = (np.exp(a), np.exp(b)) if log else (a, b)
        print(f"  {name:22s} {100 * err:5.2f}%  from frame {s:.1f} for {d:.1f} frames, {a:.4g} to {b:.4g}")


def self_test():
    import cv2
    rng = np.random.default_rng(7)
    W, H, N = 360, 640, 70
    patch = cv2.resize((rng.random((12, 12)) * 255).astype(np.uint8), (96, 96), interpolation=cv2.INTER_NEAREST)
    cv2.rectangle(patch, (0, 0), (95, 95), 255, 3)
    out_c = lambda x: 1 - (1 - np.clip(x, 0, 1)) ** 3
    truth = {}
    with tempfile.TemporaryDirectory() as d:
        v = os.path.join(d, "move.mp4")
        p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{W}x{H}", "-r", "60", "-i", "-",
                              "-c:v", "libx264", "-crf", "12", "-pix_fmt", "yuv420p", v], stdin=subprocess.PIPE)
        for i in range(1, N + 1):  # still to frame 10, then outCubic for 30 frames, shrinking to 0.6
            k = out_c((i - 10) / 30)
            x, y, s = 100 + 160 * k, 500 - 350 * k, 1 - 0.4 * k
            truth[i] = (x, y, s)
            t = cv2.resize(patch, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
            img = np.full((H, W), 40, np.uint8)
            h, w = t.shape; X, Y = int(round(x - w / 2)), int(round(y - h / 2))
            img[Y:Y + h, X:X + w] = t
            p.stdin.write(img.tobytes())
        p.stdin.close(); p.wait()
        tr = track(v, (52, 452, 148, 548), 1, N)
    lost = [i for i, r in tr.items() if r is None]
    assert not lost, f"lost at {lost}"
    miss = max(np.hypot(tr[i][0] - truth[i][0], tr[i][1] - truth[i][1]) for i in tr)
    assert miss < 1.5, f"track off by {miss:.2f} px"
    fr = sorted(tr)
    rows = ease(fr, [tr[i][1] for i in fr])
    assert rows[0][1] in ("outCubic", "bezier(.22,1,.36,1)", "outQuart") and rows[0][0] < 0.01, rows[0]
    assert abs(rows[0][2] - 10) < 1.5 and abs(rows[0][3] - 30) < 3, rows[0]
    by_name = {r[1]: r for r in ease(fr, [tr[i][1] for i in fr], top=99)}
    assert by_name["linear"][0] > 3 * by_name["outCubic"][0], "linear should fit clearly worse"
    vals = ease([1, 2, 3, 4, 5, 6], [0, 0, 10, 20, 30, 30])
    assert vals[0][0] < 0.02, vals[0]
    print(f"self-test passed: tracked {len(tr)} frames, worst {miss:.2f} px; y fits {rows[0][1]} "
          f"from frame {rows[0][2]:.1f} for {rows[0][3]:.1f} ({100 * rows[0][0]:.2f}%)")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("job", nargs="?", choices=["track", "ease"])
    ap.add_argument("src", nargs="?", help="video for track, track.json for ease")
    ap.add_argument("--box"); ap.add_argument("--from", dest="first", type=int); ap.add_argument("--to", dest="last", type=int)
    ap.add_argument("--grow", type=float, default=0.1, help="size change searched per frame, as a share")
    ap.add_argument("--pad", type=int, default=90, help="px searched around where it should be")
    ap.add_argument("--min-match", type=float, default=0.55)
    ap.add_argument("--out", default="track.json")
    ap.add_argument("--key", choices=["x", "y", "scale"], default="y")
    ap.add_argument("--values", help="frame:value pairs, comma separated")
    ap.add_argument("--log", action="store_true")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if a.job == "track":
        if not (a.src and a.box and a.first and a.last):
            ap.error("track needs VIDEO --box --from --to")
        tr = track(a.src, tuple(int(v) for v in a.box.split(",")), a.first, a.last, a.grow, pad=a.pad, min_match=a.min_match)
        json.dump(tr, open(a.out, "w"))
        lost = [i for i, r in tr.items() if r is None]
        print(f"{len(tr)} frames to {a.out}; lost in {len(lost)}" + (f": {lost[:20]}" if lost else ""))
        return
    if a.job == "ease":
        if a.values:
            f, y = zip(*[(float(p.split(":")[0]), float(p.split(":")[1])) for p in a.values.split(",")])
        elif a.src:
            k = "x y scale".split().index(a.key)
            tr = {int(i): r for i, r in json.load(open(a.src)).items()}
            f, y = zip(*[(i, tr[i][k]) for i in sorted(tr) if tr[i] and (a.first or 0) <= i <= (a.last or 10 ** 9)])
        else:
            ap.error("ease needs track.json or --values")
        y = np.log(y) if a.log else np.asarray(y)
        show(ease(f, y), a.log)
        return
    ap.print_help()


if __name__ == "__main__":
    sys.exit(main())
