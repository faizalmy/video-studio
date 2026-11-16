#!/usr/bin/env python3
"""QA stills from a Remotion project: chosen frames, a labelled contact sheet, zoom crops, and a render-twice
determinism check. Stills only, never a video render. (references/qa.md)

Usage:
  stills.py --project DIR --comp ID --out DIR (--frames 0,30,60 | --every 30 --to 899) [--around 240,480]
            [--span 10 --step 4] [--scale 0.25] [--fps 30] [--cols 6] [--entry src/index.ts] [--props '{...}']
            [--zoom FRAME:W:H:X:Y ...] [--zoom-factor 2]
  stills.py --project DIR --comp ID --out DIR --twice FRAME
  stills.py --self-test

Bundles once (npx remotion bundle), then renders each frame with `npx remotion still` from the bundle.
--around adds frames from -span to +span around each listed frame (joins, beat hits, pinned words) every --step.
Output in --out (must be new, or hold only earlier stills): fNNNNN.png per frame, sheet.jpg (frame and seconds
on each tile), zoom-FRAME-N.png (crop at full scale, enlarged with nearest-neighbour). --twice renders the frame
twice at full scale and compares pixels; exit 1 if they differ.
"""
import argparse, glob, json, os, re, shutil, subprocess, sys, tempfile

from PIL import Image, ImageChops, ImageDraw, ImageFont

OURS = re.compile(r"f\d{5}\.png|sheet\.jpg|zoom-\d+-(full|\d+)\.png|twice-[ab]\.png")  # only what this script writes


def frame_list(frames=None, every=None, to=None, around=None, span=10, step=4):
    out = set(frames or [])
    if every:
        out |= set(range(0, (to or 0) + 1, every))
        if to is not None:
            out.add(to)
    for c in around or []:
        out |= {f for f in range(c - span, c + span + 1, step) if f >= 0} | {c}
    return sorted(f for f in out if f >= 0)


class Remotion:
    def __init__(self, project, entry, comp, props=None):
        self.project, self.comp, self.props = project, comp, props
        self.tmp = tempfile.mkdtemp(prefix="stills-bundle-")
        subprocess.run(["npx", "remotion", "bundle", entry, "--out-dir", self.tmp, "--log=error"], cwd=project, check=True)

    def __call__(self, frame, path, scale=1.0):
        cmd = ["npx", "remotion", "still", self.tmp, self.comp, os.path.abspath(path), f"--frame={frame}",
               f"--scale={scale}", "--image-format=png", "--log=error"]
        if self.props:
            cmd.append(f"--props={self.props}")
        subprocess.run(cmd, cwd=self.project, check=True)

    def close(self):
        shutil.rmtree(self.tmp, ignore_errors=True)


def font(size):
    try:
        return ImageFont.load_default(size=size)
    except TypeError:
        return ImageFont.load_default()


def sheet(items, out, cols=6, fps=30, tile_w=480):
    """items: [(frame, png path)] -> labelled grid as jpg."""
    ims = [(f, Image.open(p).convert("RGB")) for f, p in items]
    th = round(tile_w * ims[0][1].height / ims[0][1].width)
    lab, pad = 28, 8
    rows = (len(ims) + cols - 1) // cols
    s = Image.new("RGB", (cols * tile_w + (cols + 1) * pad, rows * (th + lab) + (rows + 1) * pad), (24, 24, 24))
    d, fnt = ImageDraw.Draw(s), font(18)
    for k, (f, im) in enumerate(ims):
        x, y = pad + (k % cols) * (tile_w + pad), pad + (k // cols) * (th + lab + pad)
        s.paste(im.resize((tile_w, th), Image.LANCZOS), (x, y + lab))
        d.text((x + 4, y + 4), f"f{f}  {f / fps:.2f}s", font=fnt, fill=(235, 235, 235))
    s.save(out, quality=88)
    return s.size


def zoom(src, crop, out, factor=2):
    w, h, x, y = crop
    im = Image.open(src).crop((x, y, x + w, y + h))
    im.resize((w * factor, h * factor), Image.NEAREST).save(out)
    return im.size


def differ(a, b):
    """Number of pixels that differ (0 = identical)."""
    ia, ib = Image.open(a).convert("RGBA"), Image.open(b).convert("RGBA")
    if ia.size != ib.size:
        return ia.size[0] * ia.size[1]
    diff = ImageChops.difference(ia, ib).convert("L").point(lambda v: 255 if v else 0)
    return diff.histogram()[255]


def prepare(out):
    if os.path.exists(out):
        other = [p for p in os.listdir(out) if not OURS.fullmatch(p)]
        if other:
            raise SystemExit(f"stills: {out} holds files that are not stills ({other[:3]}); pick a new folder")
        shutil.rmtree(out)
    os.makedirs(out)


def run(render, out, frames, scale, fps, cols, zooms, factor):
    prepare(out)
    items = []
    for f in frames:
        p = os.path.join(out, f"f{f:05d}.png")
        render(f, p, scale)
        items.append((f, p))
    if items:
        print(os.path.join(out, "sheet.jpg"), sheet(items, os.path.join(out, "sheet.jpg"), cols, fps))
    for n, (f, crop) in enumerate(zooms):
        full = os.path.join(out, f"zoom-{f}-full.png")
        if not os.path.exists(full):
            render(f, full, 1.0)
        zoom(full, crop, os.path.join(out, f"zoom-{f}-{n}.png"), factor)
    return items


def twice(render, out, frame):
    prepare(out)
    a, b = os.path.join(out, "twice-a.png"), os.path.join(out, "twice-b.png")
    render(frame, a, 1.0); render(frame, b, 1.0)
    n = differ(a, b)
    print(f"frame {frame}: " + ("identical" if n == 0 else f"{n} pixels differ"))
    return n


def self_test():
    d = tempfile.mkdtemp()
    assert frame_list([5], every=30, to=95, around=[60], span=8, step=4) == [0, 5, 30, 52, 56, 60, 64, 68, 90, 95]
    seed = {"n": 0}

    def fake(frame, path, scale=1.0, wobble=False):
        w, h = int(1920 * scale), int(1080 * scale)
        im = Image.new("RGB", (w, h), (frame % 255, 40, 90))
        ImageDraw.Draw(im).rectangle((w // 4, h // 4, w // 2, h // 2), fill=(250, 250, 250))
        if wobble:
            seed["n"] += 1
            im.putpixel((seed["n"], 1), (0, 0, 0))
        im.save(path)

    out = os.path.join(d, "qa")
    items = run(fake, out, [0, 30, 60, 90, 120, 150, 180], 0.25, 30, 6, [(60, (200, 100, 480, 270))], 2)
    assert len(items) == 7 and len(glob.glob(os.path.join(out, "f*.png"))) == 7
    s = Image.open(os.path.join(out, "sheet.jpg"))
    assert s.size == (6 * 480 + 7 * 8, 2 * (270 + 28) + 3 * 8), s.size
    z = Image.open(os.path.join(out, "zoom-60-0.png"))
    assert z.size == (400, 200) and z.getpixel((390, 190)) == (250, 250, 250), z.size
    assert twice(fake, os.path.join(d, "t1"), 42) == 0
    assert twice(lambda f, p, sc: fake(f, p, sc, wobble=True), os.path.join(d, "t2"), 42) > 0
    prepare(out)                                 # its own stills: cleared without asking
    for name in ("notes.txt", "final.png"):
        open(os.path.join(d, "t2", name), "w").write("x")
        try:
            prepare(os.path.join(d, "t2")); raise AssertionError(f"{name} not refused")
        except SystemExit:
            assert os.path.exists(os.path.join(d, "t2", name))
        os.remove(os.path.join(d, "t2", name))
    print("stills self-test ok: frame list, labelled sheet, zoom crop, render-twice compare, out-dir guard")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--project", default=".")
    ap.add_argument("--entry", default="src/index.ts")
    ap.add_argument("--comp")
    ap.add_argument("--out")
    ap.add_argument("--frames", help="comma list")
    ap.add_argument("--every", type=int)
    ap.add_argument("--to", type=int, help="last frame for --every")
    ap.add_argument("--around", help="comma list of join/sync frames")
    ap.add_argument("--span", type=int, default=10)
    ap.add_argument("--step", type=int, default=4)
    ap.add_argument("--scale", type=float, default=0.25)
    ap.add_argument("--fps", type=float, default=30)
    ap.add_argument("--cols", type=int, default=6)
    ap.add_argument("--props", help="input props json")
    ap.add_argument("--zoom", action="append", default=[], help="FRAME:W:H:X:Y at full scale")
    ap.add_argument("--zoom-factor", type=int, default=2)
    ap.add_argument("--twice", type=int, help="render this frame twice and compare pixels")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if not (a.comp and a.out):
        ap.error("--comp and --out are required")
    if a.every and a.to is None:
        ap.error("--every needs --to (the last frame)")
    ints = lambda s: [int(x) for x in s.split(",")] if s else []
    zooms = [(int(z.split(":")[0]), tuple(int(v) for v in z.split(":")[1:5])) for z in a.zoom]
    if a.props:
        json.loads(a.props)
    r = Remotion(a.project, a.entry, a.comp, a.props)
    try:
        if a.twice is not None:
            sys.exit(1 if twice(r, a.out, a.twice) else 0)
        frames = frame_list(ints(a.frames), a.every, a.to, ints(a.around), a.span, a.step)
        if not frames and not zooms:
            ap.error("no frames: give --frames, --every/--to, --around or --zoom")
        run(r, a.out, frames, a.scale, a.fps, a.cols, zooms, a.zoom_factor)
    finally:
        r.close()


if __name__ == "__main__":
    main()
