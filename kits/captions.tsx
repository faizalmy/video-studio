// captions.tsx: KaraokeCaption, the spoken sentence shown in chunks of up to `chunk` words: the word being said sits on a
// key bar, said words in ink, words still to come pale. Props: words (Whisper [word, start s, end s]), say (the script
// line to display; aligned to the Whisper words), from (frame), top, size, colours. Cards: shorts-caption-empty-spot (CaptionTrack), karaoke variant in captions.md.
// No fade-in: a new chunk rises 14 px into place but is fully opaque from its first frame.
import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export type WordTime = [string, number, number];
type Tok = { text: string; s: number; e: number };

const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');

// Each script word with its spoken start and end frame. Whisper may write a number as digits or split a word in two:
// a script word matches one Whisper word, two joined, or an alias (alias: {"fortyfour": "44"}).
export const alignWords = (say: string, ws: WordTime[], fps: number, alias: Record<string, string> = {}): Tok[] => {
  if (!ws.length) return [];
  let j = 0;
  return say.split(' ').filter(Boolean).map((text) => {
    const want = alias[clean(text)] ?? clean(text);
    let k = j;
    let len = 1;
    for (; k < ws.length; k++) {
      if (clean(ws[k][0]) === want) break;
      if (k + 1 < ws.length && clean(ws[k][0]) + clean(ws[k + 1][0]) === want) {
        len = 2;
        break;
      }
    }
    const found = k < ws.length;
    if (found) j = k + len;
    // a word Whisper did not catch borrows the previous word's time
    const hit = ws[Math.max(0, Math.min(found ? k : j - 1, ws.length - 1))];
    const last = ws[Math.max(0, Math.min(found ? k + len - 1 : j - 1, ws.length - 1))];
    return { text, s: Math.round(hit[1] * fps), e: Math.round(last[2] * fps) };
  });
};

export const CAPTION_COLORS = { ink: '#151515', pending: '#a9aba7', key: '#151515', keyInk: '#ffffff' };

// One chunk as written by scripts/captions.py: frames, plus [text, isKey] pairs.
export type CaptionChunk = { from: number; to: number; end: number; words: [string, boolean][] };

// Big Shorts caption (ledger K1): reads the captions.py json, one chunk at a time, no fade-in (H3).
// Face, ink, keyColor and stroke come from the brand file's Captions section; these defaults apply only when it is silent.
// The default keyColor is a tonal step, not a saturated splash.
export const CaptionTrack: React.FC<{
  chunks: CaptionChunk[];
  top: number; // px from the top: the emptiest height inside the L4 safe area (1080x1920: y 220-1440), usually its lower band ~1250-1440
  size?: number;
  gutter?: number; // 140 keeps captions inside the safe area's x 140-940
  font?: string;
  ink?: string;
  keyColor?: string;
  stroke?: string; // outline for legibility over busy UI
}> = ({ chunks, top, size = 112, gutter = 140, font = 'system-ui, sans-serif', ink = '#ffffff', keyColor = '#d9d9d9', stroke = 'rgba(0,0,0,0.55)' }) => {
  const t = useCurrentFrame();
  const cur = chunks.find((c) => t >= c.from && t < c.to);
  if (!cur) return null;
  const rise = interpolate(t, [cur.from, cur.from + 6], [10, 0], { extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', left: gutter, right: gutter, top, textAlign: 'center', transform: `translateY(${rise}px)`,
      fontFamily: font, fontSize: size, fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.01em', textWrap: 'balance' as never,
      WebkitTextStroke: `${size * 0.05}px ${stroke}`, paintOrder: 'stroke fill' }}>
      {cur.words.map(([w, key], i) => (
        <span key={i} style={{ color: key ? keyColor : ink }}>{w}{i < cur.words.length - 1 ? ' ' : ''}</span>
      ))}
    </div>
  );
};

export const KaraokeCaption: React.FC<{
  words: WordTime[];
  say?: string; // defaults to the Whisper words themselves
  from?: number;
  top: number;
  size?: number;
  chunk?: number;
  gutter?: number; // side margin, px
  font?: string;
  colors?: Partial<typeof CAPTION_COLORS>; // key = the bar behind the spoken word: a deep tone of the ink, not a saturated accent
  alias?: Record<string, string>;
}> = ({ words, say, from = 0, top, size = 64, chunk = 4, gutter = 140, font = 'system-ui, sans-serif', colors = {}, alias }) => {
  const t = useCurrentFrame();
  const { fps } = useVideoConfig();
  const C = { ...CAPTION_COLORS, ...colors };
  const toks = alignWords(say ?? words.map((w) => w[0].trim()).join(' '), words, fps, alias);
  const chunks: Tok[][] = [[]];
  toks.forEach((x) => {
    const c = chunks[chunks.length - 1];
    c.push(x);
    if (c.length === chunk || /[.,!?]$/.test(x.text)) chunks.push([]);
  });
  // a lone last word joins the chunk before it, unless that chunk ended a clause
  chunks.forEach((c, i) => {
    const prev = chunks[i - 1];
    if (c.length === 1 && prev && prev.length && prev.length <= chunk && !/[.,!?]$/.test(prev[prev.length - 1].text)) prev.push(...c.splice(0));
  });
  const live = chunks.filter((c) => c.length && c[0].s >= from - 2);
  const cur = live.filter((c) => t >= c[0].s - 3).pop();
  if (!cur || t < from) return null;
  const rise = interpolate(t, [cur[0].s - 3, cur[0].s + 5], [14, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', left: gutter, right: gutter, top, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '6px 0', transform: `translateY(${rise}px)`, fontFamily: font }}>
      {cur.map((x, i) => {
        const on = t >= x.s && (i === cur.length - 1 || t < cur[i + 1].s);
        return (
          <span key={i} style={{ fontSize: size, fontWeight: 700, letterSpacing: '-0.025em', lineHeight: 1.15, padding: `${size * 0.03}px ${size * 0.22}px ${size * 0.09}px`, borderRadius: size * 0.22,
            background: on ? C.key : 'transparent', color: on ? C.keyInk : t >= x.s ? C.ink : C.pending }}>
            {x.text.replace(/[.,!?]$/, '')}
          </span>
        );
      })}
    </div>
  );
};
