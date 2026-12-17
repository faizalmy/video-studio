#!/usr/bin/env python3
"""Score a rebuilt shot against its reference, frame by frame. (references/reference-match.md)

Usage:
  match_score.py --ref REF --mine MINE [--crop W:H:X:Y] [--ceiling 4050k] [--region NAME=W:H:X:Y ...]
                 [--sheet worst.png] [--side-by-side out.mp4] [--fps 60] [--ref-matrix bt709]
  match_score.py --self-test

REF and MINE are each a video file or a folder of numbered frames, same size and same frame count.
Prints mean and worst SSIM with and without a 1.5 px blur, and the mean colour difference (0-255).
--ceiling   pushes MINE through H.264 then VP9 at that bitrate (use the reference's own) and scores it against
            itself: roughly what a perfect copy would score after the reference's compression. An estimate.
--region    tracks the mean brightness of a box in both and reports the shift that fits best; + means MINE is late.
--sheet     the four worst frames: reference, mine, loss map.
--side-by-side   labelled video, full speed then quarter speed.
--ref-matrix     set it when the reference has no colour tag and its colours look shifted.
"""
import argparse, glob, os, re, subprocess, sys, tempfile

import cv2
import numpy as np
from skimage.metrics import structural_similarity

ACCURATE = "flags=accurate_rnd+full_chroma_int+bicubic"  # ffmpeg's default scaler shifts colours by 1-2 levels


def box(s):
    w, h, x, y = map(int, s.split(":"))
    return np.s_[y:y + h, x:x + w]


def frames(path, matrix=None):
    """Yield BGR frames from a video file or a folder of numbered images."""
    if os.path.isdir(path):
        files = [f for f in glob.glob(os.path.join(path, "*")) if f.lower().endswith((".png", ".jpg", ".jpeg"))]
        for f in sorted(files, key=lambda f: [int(n) for n in re.findall(r"\d+", os.path.basename(f))]):
            yield cv2.imread(f)
        return
    size = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                           "-of", "csv=p=0:s=x", path], capture_output=True, text=True, check=True).stdout
    w, h = map(int, re.findall(r"\d+", size)[:2])
    vf = f"scale=out_range=pc:{ACCURATE}" + (f":in_color_matrix={matrix}" if matrix else "") + ",format=bgr24"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-fps_mode", "passthrough", "-vf", vf, "-f", "rawvideo", "-"],
                         stdout=subprocess.PIPE)
    while len(buf := p.stdout.read(w * h * 3)) == w * h * 3:
        yield np.frombuffer(buf, np.uint8).reshape(h, w, 3)
    if p.wait():
        sys.exit(f"ffmpeg could not read {path}")


def encode(it, out, fps, args):
    p = None
    for im in it:
        if p is None:
            h, w = im.shape[:2]
            p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}",
                                  "-r", str(fps), "-i", "-", "-vf", f"scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709:out_range=tv:{ACCURATE},format=yuv420p",
                                  *args, "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", out],
                                 stdin=subprocess.PIPE)
        p.stdin.write(im.tobytes())
    p.stdin.close()
    if p.wait():
        sys.exit(f"ffmpeg could not write {out}")


def pairs(a, b):
    end = object()
    a, b, n = iter(a), iter(b), 0
    while True:
        x, y = next(a, end), next(b, end)
        if x is end and y is end:
            return
        if x is end or y is end:
            sys.exit(f"frame counts differ: {'REF' if x is end else 'MINE'} ends after {n} frames")
        if x.shape != y.shape:
            sys.exit(f"sizes differ: {x.shape[1]}x{x.shape[0]} and {y.shape[1]}x{y.shape[0]}")
        n += 1
        yield x, y


def grey(im, crop, blur):
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    return (cv2.GaussianBlur(g, (0, 0), 1.5) if blur else g)[crop]


def score(a, b, crop):
    """Rows of (blurred SSIM, unblurred SSIM, mean abs colour difference)."""
    return np.array([(structural_similarity(grey(x, crop, 1), grey(y, crop, 1)),
                      structural_similarity(grey(x, crop, 0), grey(y, crop, 0)),
                      np.abs(x[crop].astype(int) - y[crop]).mean()) for x, y in pairs(a, b)])


def report(name, r):
    b, u = r[:, 0], r[:, 1]
    print(f"{name:<8} blurred {b.mean():.4f} (worst {b.min():.4f} f{b.argmin() + 1}) | unblurred {u.mean():.4f} "
          f"(worst {u.min():.4f} f{u.argmin() + 1}) | colour diff {r[:, 2].mean():.2f}")


def shift(a, b, reach=8):
    """Frames MINE is late (+) or early (-); None when nothing changes in the reference."""
    a, b = np.asarray(a, float), np.asarray(b, float)
    if np.ptp(a) < 1:
        return None
    m = min(reach, len(a) // 4)
    err = lambda s: np.abs(a[m:len(a) - m] - b[m + s:len(b) - m + s]).mean()
    return min(range(-m, m + 1), key=lambda s: (round(err(s), 3), abs(s)))


def label(im, text):
    im = cv2.copyMakeBorder(im, im.shape[0] // 24, 0, 0, 0, cv2.BORDER_CONSTANT)
    s = im.shape[0] / 1400
    cv2.putText(im, text, (int(20 * s), int(40 * s)), cv2.FONT_HERSHEY_SIMPLEX, s, (220, 220, 220), max(1, round(2 * s)), cv2.LINE_AA)
    return im


def sheet(ref, mine, r, crop, out):
    worst, rows = set(np.argsort(r[:, 1])[:4].tolist()), []
    for i, (x, y) in enumerate(pairs(ref, mine)):
        if i in worst:
            loss = 1 - structural_similarity(grey(x, crop, 0), grey(y, crop, 0), full=True)[1]
            loss = cv2.cvtColor((np.clip(loss, 0, 1) * 255).astype(np.uint8), cv2.COLOR_GRAY2BGR)
            rows.append(np.hstack([label(x[crop], f"ref f{i + 1}"), label(y[crop], f"mine f{i + 1}"), label(loss, "loss")]))
    cv2.imwrite(out, np.vstack(rows))


def side_by_side(ref, mine, out, fps):
    def seq():
        for speed, tag in ((1, ""), (4, " (quarter speed)")):
            for x, y in pairs(ref(), mine()):
                im = np.hstack([label(x, "Reference"), label(y, "Rebuild" + tag)])
                for _ in range(speed):
                    yield im
    encode(seq(), out, fps, ["-c:v", "libx264", "-crf", "15", "-movflags", "+faststart"])


def run(a):
    ref, mine = (lambda: frames(a.ref, a.ref_matrix)), (lambda: frames(a.mine))
    crop = box(a.crop) if a.crop else np.s_[:, :]
    r = score(ref(), mine(), crop)
    if not len(r):
        sys.exit("no frames found")
    print(f"{len(r)} frames")
    report("mine", r)
    if a.ceiling:
        with tempfile.TemporaryDirectory() as d:
            h264, vp9 = os.path.join(d, "a.mp4"), os.path.join(d, "b.webm")
            encode(mine(), h264, a.fps, ["-c:v", "libx264", "-b:v", "12M"])
            encode(frames(h264), vp9, a.fps, ["-c:v", "libvpx-vp9", "-b:v", a.ceiling, "-deadline", "good", "-cpu-used", "2"])
            report("ceiling", score(mine(), frames(vp9), crop))
    for spec in a.region:
        name, b = spec.split("=")
        lv = np.array([(x[box(b)].mean(), y[box(b)].mean()) for x, y in pairs(ref(), mine())])
        s, gap = shift(lv[:, 0], lv[:, 1]), np.abs(lv[:, 0] - lv[:, 1])
        print(f"{name}: " + ("no change in the reference" if s is None else f"best shift {s:+d} frames") +
              f", mean level {lv[:, 0].mean():.1f} / {lv[:, 1].mean():.1f}, largest gap {gap.max():.1f} at f{gap.argmax() + 1}")
    if a.sheet:
        sheet(ref(), mine(), r, crop, a.sheet)
    if a.side_by_side:
        side_by_side(ref, mine, a.side_by_side, a.fps)
    return r


def self_test():
    rng = np.random.default_rng(1)
    fine = rng.integers(60, 120, (240, 180, 1), np.uint8).repeat(3, 2)

    def shot(i, late=0, detail=True):
        im = fine.copy() if detail else np.full_like(fine, 90)
        if i - late >= 10:
            im[20:60, 20:60] = (40, 200, 120)     # an event that switches on at frame 11
        im[100:140, 10 + 4 * i:50 + 4 * i] = (200, 60, 30)
        return im

    with tempfile.TemporaryDirectory() as d:
        def folder(name, **k):
            os.makedirs(os.path.join(d, name))
            for i in range(30):                   # unpadded numbers: order must be numeric, not alphabetical
                cv2.imwrite(os.path.join(d, name, f"f{i + 1}.png"), shot(i, **k))
            return os.path.join(d, name)
        ref, late, soft = folder("ref"), folder("late", late=2), folder("soft", detail=False)
        args = lambda mine, **k: argparse.Namespace(**{**dict(ref=ref, mine=mine, ref_matrix=None, crop=None, ceiling=None, region=[],
                                                              sheet=None, side_by_side=None, fps=30), **k})
        same = run(args(ref, ceiling="400k", region=["event=30:30:25:25"], sheet=os.path.join(d, "s.png"), side_by_side=os.path.join(d, "s.mp4")))
        assert same[:, :2].min() > 0.9999 and same[:, 2].max() == 0
        assert len(list(frames(os.path.join(d, "s.mp4")))) == 30 * 5 and cv2.imread(os.path.join(d, "s.png")) is not None
        lv = [[im[25:55, 25:55].mean() for im in frames(p)] for p in (ref, late)]
        assert shift(*lv) == 2 and shift(*lv[::-1]) == -2 and shift([5] * 30, [5] * 30) is None
        s = run(args(soft))
        assert s[:, 0].mean() > s[:, 1].mean() + 0.05, "the blurred score must hide missing fine detail"
        flat = lambda: (np.full((240, 180, 3), (40, 120, 200), np.uint8) for _ in range(5))
        encode(flat(), os.path.join(d, "c.mp4"), 30, ["-c:v", "libx264", "-crf", "1"])
        back = np.mean([im.mean((0, 1)) for im in frames(os.path.join(d, "c.mp4"))], 0)
        assert np.abs(back - (40, 120, 200)).max() < 1.5, back
        for bad in ([shot(0)], [shot(0)[:100], shot(1)]):
            try:
                list(pairs([shot(0), shot(1)], bad))
                raise AssertionError("mismatch not refused")
            except SystemExit:
                pass
    print("match_score self-test ok: identical, late event, missing detail, colour round trip, ceiling, sheet, side by side, mismatch")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ref")
    ap.add_argument("--mine")
    ap.add_argument("--crop", help="W:H:X:Y, score only this area")
    ap.add_argument("--ceiling", metavar="BITRATE")
    ap.add_argument("--region", action="append", default=[], help="NAME=W:H:X:Y")
    ap.add_argument("--sheet")
    ap.add_argument("--side-by-side")
    ap.add_argument("--fps", type=float, default=60)
    ap.add_argument("--ref-matrix", choices=["bt709", "bt601"])
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if not (a.ref and a.mine):
        ap.error("--ref and --mine are required")
    run(a)


if __name__ == "__main__":
    main()
