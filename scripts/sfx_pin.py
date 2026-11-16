#!/usr/bin/env python3
"""Pin sound effects by their peak: hit frame (or beat) + meta.json -> Sequence `from` frames, printed as TS. (S5)

  from = hit_frame - peak_s * fps - output_offset_frames,  durationInFrames = ceil(length * fps) + 2

Usage:
  sfx_pin.py HITS.json --meta public/sfx/meta.json [--fps 30] [--grid grid.json | --beat-s 0.5] [--offset-frames 0]
  sfx_pin.py --self-test

HITS.json: a list of hits, each {"name": "impact", "frame": 480} or {"name": "impact", "beat": 16},
  optional "volume" (default 0.7) and "note" (the picture move it serves; printed as a comment).
  A beat becomes a film frame as round(beat * beat_s * fps), beat_s from --grid (beat_grid.py json) or --beat-s.
meta.json: from sfx_finalize.py ({name: {length, peak_s, peak_db}}).
Output: a TS `SFX` array on stdout (paste into the composition), optional --json FILE. Warns when a pin would
start before frame 0.
"""
import argparse, json, math, sys


def pin(hits, meta, fps, beat_s=None, offset=0.0):
    rows = []
    for h in hits:
        if h["name"] not in meta:
            raise SystemExit(f"sfx_pin: {h['name']} is not in meta.json")
        if "frame" in h:
            hit = float(h["frame"])
        elif beat_s:
            hit = round(float(h["beat"]) * beat_s * fps)
        else:
            raise SystemExit("sfx_pin: a hit by beat needs --grid or --beat-s")
        m = meta[h["name"]]
        rows.append({"name": h["name"], "hit": int(round(hit)), "from": int(round(hit - m["peak_s"] * fps - offset)),
                     "dur": math.ceil(m["length"] * fps) + 2, "volume": h.get("volume", 0.7),
                     "note": h.get("note", f"beat {h['beat']}" if "beat" in h else "")})
    return rows


def ts(rows, fps, offset):
    out = [f"// sfx_pin.py: from = hit - peak_s * {fps:g} - {offset:g}; play each as",
           "// <Sequence from={s.from} durationInFrames={s.dur}><Audio src={staticFile(`sfx/${s.name}.wav`)} volume={s.volume} /></Sequence>",
           "export const SFX = ["]
    for r in rows:
        note = f"  // hit {r['hit']}" + (f": {r['note']}" if r["note"] else "")
        out.append(f'  {{name: "{r["name"]}", from: {r["from"]}, dur: {r["dur"]}, volume: {r["volume"]}}},{note}')
    out.append("] as const;")
    return "\n".join(out)


def self_test():
    meta = {"impact": {"length": 0.64, "peak_s": 0.04, "peak_db": -1}, "riser": {"length": 3.0, "peak_s": 2.9, "peak_db": -3}}
    hits = [{"name": "impact", "beat": 16, "volume": 0.9, "note": "logo lands"}, {"name": "riser", "frame": 480},
            {"name": "riser", "frame": 30}]
    rows = pin(hits, meta, 30, beat_s=0.5)
    assert rows[0]["hit"] == 240 and rows[0]["from"] == 239 and rows[0]["dur"] == 22, rows[0]
    assert rows[1]["from"] == 393, rows[1]          # 480 - 2.9 * 30
    assert rows[2]["from"] < 0
    assert pin(hits[:1], meta, 30, beat_s=0.5, offset=2)[0]["from"] == 237
    s = ts(rows, 30, 0)
    assert 'name: "impact", from: 239, dur: 22, volume: 0.9' in s and "logo lands" in s, s
    print("sfx_pin self-test ok: beat and frame hits pinned by peak, offset applied")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("hits", nargs="?")
    ap.add_argument("--meta")
    ap.add_argument("--fps", type=float, default=30)
    ap.add_argument("--grid")
    ap.add_argument("--beat-s", type=float)
    ap.add_argument("--offset-frames", type=float, default=0, help="measured output offset (beat-sync.md section 5)")
    ap.add_argument("--json")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if not (a.hits and a.meta):
        ap.error("HITS and --meta are required")
    beat_s = a.beat_s or (json.load(open(a.grid))["beat_s"] if a.grid else None)
    rows = pin(json.load(open(a.hits)), json.load(open(a.meta)), a.fps, beat_s, a.offset_frames)
    for r in rows:
        if r["from"] < 0:
            print(f"sfx_pin: {r['name']} at hit {r['hit']} would start at {r['from']} (before frame 0)", file=sys.stderr)
    print(ts(rows, a.fps, a.offset_frames))
    if a.json:
        json.dump(rows, open(a.json, "w"), indent=1)


if __name__ == "__main__":
    main()
