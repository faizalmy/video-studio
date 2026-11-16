// fx.tsx: promo transitions. GlyphField (glyphs pop around a centre), Opener (a line builds word by word in brackets,
// fragments scatter, a wall of stills drifts out of a wash and collapses into your `mark`), SendSpray (glyphs after a
// send), Streaks (colour bars fly in smeared and settle on given slots), Mosaic (a still breaks into tiles on a dotted grid).
// Cards: screen-wall-collapse, send-wash (SendSpray), chips-to-streaks, mosaic-break. Every "random" value is a hash of its index (deterministic).
import React from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { EASE, mix, ramp } from './polish';

const hash = (i: number, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const FX_MONO = 'ui-monospace, Menlo, monospace';
export const FX_SANS = 'system-ui, sans-serif';
// tonal accents: dimmed so no glyph reads as a saturated splash; pass your brand's own tints
export const FX_TINTS = ['#a99bc4', '#8ea3c4', '#c79aa4', '#c9ad7f', '#8fb39d'];
const GLYPHS = ['/', '//', '<', '>', '*', '{', '}', '/'];

// the wash, duplicated from take.tsx so this file stands alone
const washFilter = (k: number) =>
  k <= 0.001 ? undefined
    : `invert(${(0.9 * k).toFixed(3)}) hue-rotate(${(160 * k).toFixed(1)}deg) saturate(${(1 + 2.6 * k).toFixed(2)}) contrast(${(1 - 0.25 * k).toFixed(3)}) blur(${(26 * k).toFixed(1)}px)`;
const WashTint: React.FC<{ k: number }> = ({ k }) => k <= 0.001 ? null : (
  <div style={{
    position: 'absolute', inset: 0, mixBlendMode: 'color', opacity: Math.min(1, k * 1.3),
    background: 'radial-gradient(60% 70% at 18% 28%, #e8a46a, transparent 70%), radial-gradient(55% 60% at 82% 22%, #93c6dc, transparent 72%), radial-gradient(70% 70% at 62% 88%, #d99aae, transparent 70%), #e6c08f',
  }} />
);

// a deterministic scatter point inside the frame, away from the edges
const scatter = (i: number, W: number, H: number, salt: number) => ({ x: W * (0.12 + 0.72 * hash(i, salt)), y: H * (0.14 + 0.72 * hash(i, salt + 1)) });

// Glyphs that pop on and off around a centre; births spread over from..to. Defaults to the frame centre.
export const GlyphField: React.FC<{
  from: number; to: number; count: number; cx?: number; cy?: number; rx?: number; ry?: number; seed?: number; size?: number;
  glyphs?: string[]; tints?: string[]; dim?: string; font?: string;
}> = ({ from, to, count, cx, cy, rx, ry, seed = 0, size = 40, glyphs = GLYPHS, tints = FX_TINTS, dim = '#7d827f', font = FX_MONO }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const X = cx ?? W / 2, Y = cy ?? H * 0.44, RX = rx ?? W * 0.29, RY = ry ?? H * 0.28;
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const born = from + hash(i, seed + 1) * (to - from);
        const life = 8 + hash(i, seed + 2) * 12;
        const t = (f - born) / life;
        if (t < 0 || t > 1) return null;
        const a = hash(i, seed + 3) * Math.PI * 2, r = 0.32 + 0.68 * hash(i, seed + 4);
        const tint = hash(i, seed + 5) < 0.3 ? tints[i % tints.length] : dim;
        const op = Math.min(1, t * 6) * Math.min(1, (1 - t) * 5);
        return (
          <div key={i} style={{
            position: 'absolute', left: X + Math.cos(a) * RX * r, top: Y + Math.sin(a) * RY * r,
            transform: `translate(-50%,-50%) rotate(${hash(i, seed + 6) < 0.5 ? 0 : 12}deg)`,
            fontFamily: font, fontSize: size * (0.8 + 0.4 * hash(i, seed + 7)), color: tint, opacity: op,
          }}>{glyphs[i % glyphs.length]}</div>
        );
      })}
    </>
  );
};

export type Still = { src: string; x: number; y: number; w: number }; // centre x, y and width in frame px; 16:9
export type MarkSlot = { x: number; y: number; size: number; r: number }; // where the wall collapses: centre, box, radius

// Opener timings in frames (defaults from a 138-frame opener at 30 fps on a ~124 BPM bed; retime to your grid)
const OPEN_AT = { textOut: 80, fragments: 73, wall: 87, collapse: 110, mark: 122 };

export const Opener: React.FC<{
  words: [number, string][]; // [frame, line so far]: each entry replaces the last ("Ship", "Ship faster", ...), on beats
  mark: React.ReactNode;     // your logo, drawn inside the slot once the wall lands there
  fragments?: string[];      // short strings that scatter (your install command, a component name); never demo data
  stills?: Still[];          // the wall: centre-first
  slot?: MarkSlot;
  at?: Partial<typeof OPEN_AT>;
  bg?: string; fg?: string; dim?: string; tints?: string[]; mono?: string; sans?: string; fontSize?: number;
}> = ({ words, mark, fragments = [], stills = [], slot, at = {}, bg = '#0b0d0c', fg = '#fafafa', dim = '#7d827f', tints = FX_TINTS, mono = FX_MONO, sans = FX_SANS, fontSize = 46 }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const A = { ...OPEN_AT, ...at };
  const S = slot ?? { x: W / 2, y: H * 0.458, size: H * 0.179, r: H * 0.06 };
  const textTop = H * 0.42;
  const word = [...words].reverse().find(([t]) => f >= t);
  const wAt = word ? word[0] : 0;
  const pop = ramp(f, wAt, 6, EASE.snappy);
  const textW = word ? word[1].length * fontSize * 0.55 : 0;
  const textOut = 1 - ramp(f, A.textOut, 8, EASE.out);
  const brIn = words.length ? ramp(f, words[0][0], 6, EASE.out) : 0;
  const collapse = ramp(f, A.collapse, 20, EASE.smooth);
  const markIn = ramp(f, A.mark, 6, EASE.out);
  return (
    <AbsoluteFill style={{ background: bg, overflow: 'hidden', fontFamily: sans }}>
      <GlyphField from={0} to={A.textOut + 4} count={34} tints={tints} dim={dim} font={mono} />
      {word && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: textTop, textAlign: 'center', fontSize, fontWeight: 600, letterSpacing: '-0.02em', color: fg,
          opacity: textOut, transform: `scale(${mix(1.06, 1, pop).toFixed(4)})` }}>{word[1]}</div>
      )}
      {['<', '>'].map((b, i) => (
        <div key={b} style={{ position: 'absolute', top: textTop, left: W / 2 + (i ? 1 : -1) * (textW / 2 + fontSize * 1.13) - fontSize * 0.26, fontFamily: mono, fontSize, color: dim,
          opacity: brIn * textOut }}>{b}</div>
      ))}
      {fragments.map((c, i) => {
        const t0 = A.fragments + i * 1.4;
        const op = ramp(f, t0, 3, EASE.out) * (1 - ramp(f, A.wall - 1 + (i % 3), 6, EASE.out));
        if (op <= 0) return null;
        const p = scatter(i, W, H, 20);
        return <div key={i} style={{ position: 'absolute', left: p.x, top: p.y, fontFamily: mono, fontSize: fontSize * 0.48, color: i % 4 === 1 ? tints[i % tints.length] : dim, opacity: op, whiteSpace: 'pre' }}>{c}</div>;
      })}
      {stills.map(({ src, x, y, w }, i) => {
        const t0 = A.wall + i * 2.2;
        const inT = ramp(f, t0, 10, EASE.snappy);
        if (inT <= 0) return null;
        const drift = ramp(f, t0, 40, EASE.linear);
        const h = (w * 9) / 16;
        const px = mix(x + (x - W / 2) * 0.06 * (1 - inT) + (hash(i, 9) - 0.5) * 30 * drift, S.x, collapse);
        const py = mix(y + (y - H / 2) * 0.06 * (1 - inT) + (hash(i, 8) - 0.5) * 18 * drift, S.y, collapse);
        const ww = mix(w * mix(0.92, 1, inT), S.size, collapse), hh = mix(h * mix(0.92, 1, inT), S.size, collapse);
        const wash = 1 - ramp(f, t0 + 2, 12, EASE.out);
        return (
          <div key={i} style={{
            position: 'absolute', left: px - ww / 2, top: py - hh / 2, width: ww, height: hh, overflow: 'hidden',
            borderRadius: mix(10, S.r, collapse), outline: '1px solid rgba(255,255,255,0.1)', opacity: inT * (1 - ramp(f, A.mark, 10, EASE.out)),
            zIndex: 10 - i,
          }}>
            <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: washFilter(wash) }} />
            <WashTint k={wash} />
          </div>
        );
      })}
      {markIn > 0 && (
        <div style={{ position: 'absolute', left: S.x - S.size / 2, top: S.y - S.size / 2, width: S.size, height: S.size,
          display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: markIn, zIndex: 20 }}>{mark}</div>
      )}
    </AbsoluteFill>
  );
};

// The glyph spray around a send: glyphs and fragments over the wash (overlay, no background)
export const SendSpray: React.FC<{ fragments?: string[]; color?: string; tints?: string[]; mono?: string; cy?: number }> = ({
  fragments = [], color = '#0b0d0c', tints = FX_TINTS, mono = FX_MONO, cy,
}) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <GlyphField from={0} to={18} count={16} seed={4} cy={cy ?? H * 0.46} tints={tints} font={mono} />
      {fragments.slice(0, 6).map((c, i) => {
        const op = ramp(f, 6 + i * 1.5, 3, EASE.out) * (1 - ramp(f, 20 + i, 6, EASE.out));
        const p = scatter(i, W, H, 40);
        return op > 0 ? <div key={i} style={{ position: 'absolute', left: p.x, top: p.y, fontFamily: mono, fontSize: H * 0.02, color, opacity: op * 0.7 }}>{c}</div> : null;
      })}
    </AbsoluteFill>
  );
};

// Colour streaks fly in from the left, smeared, and settle on `bars` ([x, y, width, colour] at full bleed, frame px,
// read from the incoming shot's first frame) inside a window at scale `win`. settle = frames to land; fade = [from, to].
export type Bar = [number, number, number, string];
export const Streaks: React.FC<{ bars: Bar[]; win: number; settle: number; fade: [number, number]; height?: number }> = ({ bars, win, settle, fade, height = 30 }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const out = 1 - ramp(f, fade[0], fade[1] - fade[0], EASE.out);
  const t = (i: number) => ramp(f, hash(i, 2) * 8, settle - hash(i, 2) * 8, EASE.snappy);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        {bars.map((_, i) => (
          <filter key={i} id={`st${id}${i}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={`${(4 + (1 - t(i)) * 60).toFixed(1)} ${(4 + (1 - t(i)) * 6).toFixed(1)}`} />
          </filter>
        ))}
      </svg>
      {bars.map(([x, y, w, col], i) => {
        const X = W / 2 + (x - W / 2) * win, Y = H / 2 + (y + height / 2 + 1 - H / 2) * win, BW = w * win;
        const from = -W * (0.36 + hash(i, 3) * 0.47);
        return (
          <div key={i} style={{
            position: 'absolute', left: mix(X + from, X, t(i)), top: Y - (height / 2) * win, width: BW * mix(2.4, 1, t(i)), height: height * win, borderRadius: 10,
            background: col, opacity: 0.85 * out * Math.min(1, f / 3), filter: `url(#st${id}${i})`,
          }} />
        );
      })}
    </AbsoluteFill>
  );
};

// A still of the outgoing shot breaks into tiles on a dotted grid, washing as it goes, uncovering the next shot below it.
export const Mosaic: React.FC<{ src: string; cols?: number; rows?: number; span?: number; line?: string }> = ({ src, cols = 8, rows = 5, span = 22, line = 'rgba(255,255,255,0.22)' }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const tw = W / cols, th = H / rows;
  const wash = ramp(f, 0, 8, EASE.out) * 0.75;
  const gridOp = ramp(f, 2, 4, EASE.out) * (1 - ramp(f, span - 4, 6, EASE.out));
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const t = ramp(f, 4 + hash(i, 7) * (span - 12), 8, EASE.exit);
        if (t >= 1) return null;
        return (
          <div key={i} style={{
            position: 'absolute', left: c * tw, top: r * th, width: tw, height: th, overflow: 'hidden',
            transform: `scale(${(1 - t).toFixed(3)})`, opacity: 1 - t * 0.6,
          }}>
            <Img src={src} style={{ position: 'absolute', left: -c * tw, top: -r * th, width: W, height: H, maxWidth: 'none', filter: washFilter(wash) }} />
            <div style={{ position: 'absolute', left: -c * tw, top: -r * th, width: W, height: H }}><WashTint k={wash} /></div>
          </div>
        );
      })}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: gridOp }}>
        {Array.from({ length: cols - 1 }, (_, c) => <line key={`c${c}`} x1={(c + 1) * tw} x2={(c + 1) * tw} y1={0} y2={H} stroke={line} strokeWidth={1} strokeLinecap="round" />)}
        {Array.from({ length: rows - 1 }, (_, r) => <line key={`r${r}`} y1={(r + 1) * th} y2={(r + 1) * th} x1={0} x2={W} stroke={line} strokeWidth={1} strokeLinecap="round" />)}
        {Array.from({ length: (cols - 1) * (rows - 1) }, (_, i) => (
          <circle key={i} cx={((i % (cols - 1)) + 1) * tw} cy={(Math.floor(i / (cols - 1)) + 1) * th} r={3.5} fill="rgba(255,255,255,0.8)" />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
