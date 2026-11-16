#!/usr/bin/env python3
"""Word-timed caption chunks for Shorts and reels, as json for the captions kit. (references/captions.md)

Usage:
  captions.py --words BEAT.words.json [--text SCRIPT.txt] [--keywords prompt,chart] [--at 0] [--fps 30] -o caps.json
  captions.py --alignment BEAT.alignment.json [--text SCRIPT.txt] ...        ElevenLabs character alignment
  captions.py --srt EPISODE.srt (--words WHISPER.json | --audio SHORT.mp4) ...  srt text on Whisper word times
  captions.py --self-test

Timing comes from the voice: Whisper words ([{word, start, end}] or [[word, start, end]]), a TTS character
alignment, or Whisper run on --audio (whisper_check.py). On-screen text comes from --text or --srt when given
(lined up with the heard words, so the script's spelling wins over Whisper's digits and splits; script words the
audio does not contain drop out), else from the timing words themselves.
Chunks: break at . , ? ! : ;  a phrase over 4 words splits in half; a lone word joins the chunk before it when that
stays at 4 words or fewer. At most one key word per chunk (the first match from --keywords).
Output: [{"from": f, "to": f, "end": f, "words": [["Drag", false], ["rows", true]]}] in frames, offset by --at.
A chunk shows from its first word to the next chunk's start when that gap is under 12 frames, else 8 frames past
its last word; the last chunk holds 12 frames.
"""
import argparse, difflib, json, re, sys

PUNCT = ".,?!:;"


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def from_words(js):
    return [(w["word"].strip(), float(w["start"]), float(w["end"])) if isinstance(w, dict) else (str(w[0]).strip(), float(w[1]), float(w[2]))
            for w in js if (w["word"] if isinstance(w, dict) else w[0]).strip()]


def from_alignment(al):
    """Words from a character alignment; [tags] and the closing '...' are dropped."""
    ch, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    out, cur, s0, e0, tag = [], "", None, None, False
    for c, s, e in zip(ch, st, en):
        if c == "[": tag = True
        if tag:
            tag = c != "]"; continue
        if c.isspace():
            if cur: out.append((cur, s0, e0))
            cur = ""; continue
        if not cur: s0 = s
        cur += c; e0 = e
    if cur: out.append((cur, s0, e0))
    return [w for w in out if norm(w[0])]


def srt_text(path):
    return re.sub(r"(?m)^\d+\s*$|^[\d:,.]+ --> [\d:,.]+.*$", " ", open(path).read())


def align(ref, heard):
    """Give each reference word the time of the heard word(s) it matches. Replace blocks of similar size share
    their time evenly (script spelling over Whisper's split or digits); far larger blocks are a shot edge and
    keep only what was heard; reference words with no heard counterpart drop out."""
    a, b = [norm(w) for w in ref], [norm(w) for w, *_ in heard]
    out = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == "equal":
            out += [(ref[i1 + k], heard[j1 + k][1], heard[j1 + k][2]) for k in range(i2 - i1)]
        elif op == "replace" and (i2 - i1 > 2 * (j2 - j1) + 1 or heard[j2 - 1][2] - heard[j1][1] < 0.12 * (i2 - i1)):
            vocab = set(a)
            out += [heard[j] for j in range(j1, j2) if b[j] in vocab and heard[j][2] - heard[j][1] > 0.02]
        elif op == "replace":
            s0, s1 = heard[j1][1], heard[j2 - 1][2]
            step = (s1 - s0) / (i2 - i1)
            out += [(ref[i1 + k], s0 + step * k, s0 + step * (k + 1)) for k in range(i2 - i1)]
    return [w for n, w in enumerate(out) if n == 0 or w[1] >= out[n - 1][1] - 0.05]


def chunk(words, keywords=(), fps=30, at=0):
    keys = {norm(k) for k in keywords}
    phrases, cur = [], []
    for w in words:
        cur.append(w)
        if w[0][-1:] in PUNCT:
            phrases.append(cur); cur = []
    if cur: phrases.append(cur)
    groups = []
    for ph in phrases:
        h = (len(ph) + 1) // 2
        for g in ([ph[:h], ph[h:]] if len(ph) > 4 else [ph]):
            if len(g) == 1 and groups and len(groups[-1]) < 4 and (g[0][1] - groups[-1][-1][2]) * fps < 12:
                groups[-1] = groups[-1] + g
            else:
                groups.append(g)
    caps = []
    for g in groups:
        marked, done = [], False
        for t, _, _ in g:
            k = not done and norm(t) in keys
            done = done or k
            marked.append([t.rstrip(",;:") if t[-1:] in ",;:" else t, k])
        caps.append({"from": round(at + g[0][1] * fps), "end": round(at + g[-1][2] * fps), "words": marked})
    for a, b in zip(caps, caps[1:]):
        a["to"] = b["from"] if b["from"] - a["end"] < 12 else a["end"] + 8
    if caps:
        caps[-1]["to"] = caps[-1]["end"] + 12
    return [{"from": c["from"], "to": c["to"], "end": c["end"], "words": c["words"]} for c in caps]


def self_test():
    heard = [("Drag", 0.0, 0.3), ("a", 0.3, 0.4), ("row", 0.4, 0.7), ("to", 0.7, 0.8), ("reorder", 0.8, 1.2),
             ("the", 1.2, 1.3), ("list.", 1.3, 1.7), ("Then", 2.5, 2.7), ("pin", 2.7, 3.0), ("it.", 3.0, 3.3)]
    caps = chunk(heard, ["row", "pin", "list"])
    assert [len(c["words"]) for c in caps] == [4, 3, 3], caps
    assert all(1 <= len(c["words"]) <= 4 for c in caps)
    assert all(sum(k for _, k in c["words"]) <= 1 for c in caps), caps
    assert caps[0]["words"][2] == ["row", True] and caps[1]["words"][2] == ["list.", True]
    assert caps[0]["from"] == 0 and caps[0]["to"] == caps[1]["from"] and caps[1]["to"] == caps[1]["end"] + 8
    assert caps[-1]["to"] == caps[-1]["end"] + 12
    assert chunk(heard, at=100)[0]["from"] == 100
    # alignment mode: tag and trailing dots dropped
    text = "[calmer] Pin it. ..."
    al = {"characters": list(text), "character_start_times_seconds": [i * 0.05 for i in range(len(text))],
          "character_end_times_seconds": [i * 0.05 + 0.04 for i in range(len(text))]}
    ws = from_alignment(al)
    assert [w[0] for w in ws] == ["Pin", "it."] and abs(ws[0][1] - 0.45) < 1e-9, ws
    # srt + Whisper mode: script spelling wins, words outside the clip drop out
    ref = "Hey there. Sort by balance, then search data-grid".split()
    wh = [("sort", 1, 1.2), ("by", 1.2, 1.3), ("balance", 1.3, 1.8), ("then", 2, 2.2), ("search", 2.2, 2.6),
          ("data", 2.7, 2.9), ("grid", 2.9, 3.2)]
    w = align(ref, wh)
    assert [x[0] for x in w] == ref[2:] and w[-1] == ("data-grid", 2.7, 3.2), w
    assert "Sort" in srt_text_test()
    assert from_words([{"word": " a ", "start": 0, "end": 1}, ["b", 1, 2]]) == [("a", 0.0, 1.0), ("b", 1.0, 2.0)]
    print("captions self-test ok: 1-4 word chunks, one key word each, holds, alignment and srt modes")


def srt_text_test():
    import os, tempfile
    p = os.path.join(tempfile.mkdtemp(), "a.srt")
    open(p, "w").write("1\n00:00:01,000 --> 00:00:02,000\nSort by balance,\n\n2\n00:00:02,000 --> 00:00:03,000\nthen search\n")
    t = srt_text(p)
    assert "-->" not in t and t.split() == ["Sort", "by", "balance,", "then", "search"], t
    return t


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    src = ap.add_mutually_exclusive_group()
    src.add_argument("--words"); src.add_argument("--alignment"); src.add_argument("--audio")
    ap.add_argument("--text", help="script text file (on-screen spelling)")
    ap.add_argument("--srt", help="srt file (on-screen spelling)")
    ap.add_argument("--keywords", default="")
    ap.add_argument("--at", type=float, default=0, help="frame where this voice starts in the composition")
    ap.add_argument("--fps", type=float, default=30)
    ap.add_argument("-o", "--out")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if a.words:
        heard = from_words(json.load(open(a.words)))
    elif a.alignment:
        heard = from_alignment(json.load(open(a.alignment)))
    elif a.audio:
        sys.path.insert(0, __file__.rsplit("/", 1)[0])
        import whisper_check
        heard = from_words(whisper_check.transcribe(a.audio))
    else:
        ap.error("timing source needed: --words, --alignment or --audio")
    ref = srt_text(a.srt) if a.srt else (open(a.text).read() if a.text else None)
    words = align(ref.split(), heard) if ref else heard
    caps = chunk(words, [k for k in a.keywords.split(",") if k], a.fps, a.at)
    out = json.dumps(caps, indent=0)
    if a.out:
        open(a.out, "w").write(out + "\n")
        print(f"{a.out}: {len(caps)} captions from {len(words)} words", file=sys.stderr)
    else:
        print(out)


if __name__ == "__main__":
    main()
