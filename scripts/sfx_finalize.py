#!/usr/bin/env python3
"""Raw sound-effect takes to ready files: one-shots start 40 ms before their peak and keep a fixed tail,
beds and risers keep their whole length; every file gets a 40 ms fade-out and a peak level. (sound.md)

Usage:
  sfx_finalize.py --out final/ impact=raw/impact-2.wav:0.6:-1 rim=raw/rim-1.wav:0.2:-3 riser=raw/riser.wav:whole:-3
  sfx_finalize.py --out final/ --picks picks.json      # {"impact": ["raw/impact-2.wav", 0.6, -1], "riser": [..., null, -3]}
  sfx_finalize.py --self-test

Each pick is NAME=SOURCE[:TAIL[:DB]]: TAIL is seconds kept after the peak, or "whole" (default 0.3);
DB is the peak level in dBFS (default -3). Sources: anything ffmpeg reads.
Output: OUT/NAME.wav (48 kHz, 16-bit, stereo) and OUT/meta.json, merged with any meta already there:
  {"impact": {"length": 0.64, "peak_s": 0.04, "peak_db": -1.0, "source": "impact-2.wav"}}
sfx_pin.py reads meta.json to pin each file by its peak.
"""
import argparse, json, os, subprocess, tempfile, wave

import numpy as np

SR = 48000


def read(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def finalize(a, tail, db):
    if not np.abs(a).max():
        raise ValueError("silent take")
    pk = int(np.argmax(np.abs(a).max(1)))
    if tail is not None:                       # one-shot: 40 ms before the peak, fixed tail after it
        a = a[max(0, pk - int(0.04 * SR)):pk + int(tail * SR)]
    f = min(len(a), int(0.04 * SR))
    a[-f:] *= np.linspace(1, 0, f)[:, None]
    a *= 10 ** (db / 20) / np.abs(a).max()
    return a


def write(path, a):
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(a, -1, 1) * 32767).astype("<i2").tobytes())


def info(a, src):
    m = np.abs(a).max(1)
    return {"length": round(len(a) / SR, 3), "peak_s": round(float(np.argmax(m)) / SR, 3),
            "peak_db": round(float(20 * np.log10(m.max())), 2), "source": os.path.basename(src)}


def parse_pick(s):
    name, rest = s.split("=", 1)
    parts = rest.rsplit(":", 2) if rest.count(":") >= 2 else rest.split(":")
    src = parts[0]
    tail = parts[1] if len(parts) > 1 else "0.3"
    db = float(parts[2]) if len(parts) > 2 else -3.0
    return name, src, (None if tail in ("whole", "none", "") else float(tail)), db


def run(picks, out):
    os.makedirs(out, exist_ok=True)
    mp = os.path.join(out, "meta.json")
    meta = json.load(open(mp)) if os.path.exists(mp) else {}
    for name, src, tail, db in picks:
        a = finalize(read(src), tail, db)
        write(os.path.join(out, f"{name}.wav"), a)
        meta[name] = info(a, src)
        print(name, meta[name])
    json.dump(meta, open(mp, "w"), indent=1)
    return meta


def self_test():
    d = tempfile.mkdtemp()
    n = np.arange(int(0.5 * SR)) / SR
    hit = np.sin(2 * np.pi * 200 * n) * np.exp(-n * 12)
    take = np.concatenate([np.zeros(int(0.3 * SR)), np.linspace(0, 1, int(0.02 * SR)) * 0.2, hit * 0.2, np.full(SR, 1e-3)])
    write(os.path.join(d, "raw.wav"), np.stack([take, take], 1))
    meta = run([parse_pick(f"hit={d}/raw.wav:0.2:-1"), parse_pick(f"bed={d}/raw.wav:whole:-6")], os.path.join(d, "final"))
    h, b = meta["hit"], meta["bed"]
    assert abs(h["peak_s"] - 0.04) < 0.002, h
    assert abs(h["length"] - 0.24) < 0.002, h
    assert abs(h["peak_db"] + 1) < 0.1 and abs(b["peak_db"] + 6) < 0.1, (h, b)
    assert abs(b["length"] - len(take) / SR) < 0.002 and abs(b["peak_s"] - 0.32) < 0.01, b
    a = read(os.path.join(d, "final", "hit.wav"))
    assert np.abs(a[-10:]).max() < 1e-3, "no fade at the end"
    assert json.load(open(os.path.join(d, "final", "meta.json"))).keys() == {"hit", "bed"}
    assert parse_pick("x=a.wav") == ("x", "a.wav", 0.3, -3.0)
    print("sfx_finalize self-test ok: 40 ms pre-roll, tail, fade, level, meta.json")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("picks", nargs="*", help="NAME=SOURCE[:TAIL[:DB]]")
    ap.add_argument("--picks", dest="picks_json", help="json {name: [source, tail|null, db]}")
    ap.add_argument("--out", default="final")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    picks = [parse_pick(p) for p in a.picks]
    if a.picks_json:
        picks += [(k, v[0], v[1], float(v[2])) for k, v in json.load(open(a.picks_json)).items()]
    if not picks:
        ap.error("no picks")
    run(picks, a.out)


if __name__ == "__main__":
    main()
