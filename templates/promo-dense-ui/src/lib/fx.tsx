// Transitions that span cuts: the glyph-burst opener that becomes a wall of screens and collapses into the mark,
// the glyph spray after a send, the streaks that settle into the board's event bars, and the tile mosaic that
// breaks one shot into the next. Deterministic: every scattered value is a hash of its index.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { BRAND } from '../brand';
import { RING } from '../Mark';
import { EASE, hash, mix, ramp } from './Polish';
import { BOARD_BARS, ScreenStill } from './screens';
import { MONO, SANS } from './ui';
import { TAKES, WashTint, washFilter } from './take';

const FG = BRAND.palette.ink, DIM = '#7d827f', CANVAS = BRAND.palette.canvas;
const TINTS = BRAND.screen.tints;
const GLYPHS = ['/', '//', '<', '>', '*', '{', '}', '/'];

// glyphs that pop on and off around a centre; density follows `from`..`to`
export const GlyphField: React.FC<{ from: number; to: number; count: number; cx?: number; cy?: number; rx?: number; ry?: number; seed?: number; size?: number }> = ({
  from, to, count, cx = 960, cy = 480, rx = 560, ry = 300, seed = 0, size = 40,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const born = from + hash(i, seed + 1) * (to - from);
        const life = 8 + hash(i, seed + 2) * 12;
        const t = (f - born) / life;
        if (t < 0 || t > 1) return null;
        const a = hash(i, seed + 3) * Math.PI * 2, r = 0.32 + 0.68 * hash(i, seed + 4);
        const tint = hash(i, seed + 5) < 0.3 ? TINTS[i % TINTS.length] : DIM;
        const op = Math.min(1, t * 6) * Math.min(1, (1 - t) * 5);
        return (
          <div key={i} style={{
            position: 'absolute', left: cx + Math.cos(a) * rx * r, top: cy + Math.sin(a) * ry * r, transform: `translate(-50%,-50%) rotate(${hash(i, seed + 6) < 0.5 ? 0 : 12}deg)`,
            fontFamily: MONO, fontSize: size * (0.8 + 0.4 * hash(i, seed + 7)), color: tint, opacity: op,
          }}>{GLYPHS[i % GLYPHS.length]}</div>
        );
      })}
    </>
  );
};

// code fragments that flash around the opener; use strings from your own build (install command, a component, a prop)
const CODE = ['"use client"', BRAND.command, '<Overview />', 'useState<string | null>', '<Board />', 'className="size-56"',
  'onValueChange={setValue}', 'export function Panel()', '<Rows />', 'import { Card }', '<Search />', 'aria-label="Search"'];
const CODE_AT: [number, number][] = [[300, 250], [1500, 210], [1330, 330], [420, 620], [1520, 700], [640, 790], [1210, 820], [250, 410], [1680, 470], [820, 180], [1060, 640], [380, 880]];

// the wall: screens, centre first; [take, centre x, centre y, width]
const WALL: [string, number, number, number][] = [
  ['home', 960, 500, 600], ['board', 440, 290, 430], ['usage', 1490, 280, 450], ['gallery', 400, 770, 470],
  ['trend', 1530, 790, 430], ['tone', 1000, 160, 330], ['rows', 1110, 900, 360],
];

// shot 1 (138f): the line builds word by word inside brackets while glyphs spray, code fragments scatter, a wall
// of screens drifts in out of the wash, then the wall collapses into the mark outline the next shot starts on.
// Words land on beats -1..2 of the bed's grid (15, 29, 44, 58), the wall on bar 1 (87), the cut on the half beat at 138.
export const Opener: React.FC = () => {
  const f = useCurrentFrame();
  const word = [...BRAND.copy.opener].reverse().find(([at]) => f >= at);
  const wAt = word ? word[0] : 0;
  const pop = ramp(f, wAt, 6, EASE.snappy);
  const textW = word ? word[1].length * 46 * 0.55 : 0;
  const textOut = 1 - ramp(f, 80, 8, EASE.out);
  const brIn = ramp(f, 15, 6, EASE.out);
  const collapse = ramp(f, 110, 20, EASE.smooth);
  const ringIn = ramp(f, 122, 6, EASE.out);
  return (
    <AbsoluteFill style={{ background: CANVAS, overflow: 'hidden', fontFamily: SANS }}>
      <GlyphField from={0} to={84} count={34} />
      {word && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 452, textAlign: 'center', fontFamily: BRAND.font.display, fontSize: 46, fontWeight: 600, letterSpacing: '-0.02em', color: FG,
          opacity: textOut, transform: `scale(${mix(1.06, 1, pop).toFixed(4)})` }}>{word[1]}</div>
      )}
      {['<', '>'].map((b, i) => (
        <div key={b} style={{ position: 'absolute', top: 452, left: 960 + (i ? 1 : -1) * (textW / 2 + 52) - 12, fontFamily: MONO, fontSize: 46, color: DIM,
          opacity: brIn * textOut }}>{b}</div>
      ))}
      {CODE.map((c, i) => {
        const at = 73 + i * 1.4;
        const op = ramp(f, at, 3, EASE.out) * (1 - ramp(f, 86 + (i % 3), 6, EASE.out));
        if (op <= 0) return null;
        return <div key={c} style={{ position: 'absolute', left: CODE_AT[i][0], top: CODE_AT[i][1], fontFamily: MONO, fontSize: 22, color: i % 4 === 1 ? TINTS[i % 5] : DIM, opacity: op, whiteSpace: 'pre' }}>{c}</div>;
      })}
      {WALL.map(([src, x, y, w], i) => {
        const at = 87 + i * 2.2;
        const inT = ramp(f, at, 10, EASE.snappy);
        if (inT <= 0) return null;
        const drift = ramp(f, at, 40, EASE.linear);
        const h = (w * 9) / 16;
        const px = mix(x + (x - 960) * 0.06 * (1 - inT) + (hash(i, 9) - 0.5) * 30 * drift, RING.cx, collapse);
        const py = mix(y + (y - 540) * 0.06 * (1 - inT) + (hash(i, 8) - 0.5) * 18 * drift, RING.cy, collapse);
        const ww = mix(w * mix(0.92, 1, inT), RING.w, collapse), hh = mix(h * mix(0.92, 1, inT), RING.h, collapse);
        const wash = 1 - ramp(f, at + 2, 12, EASE.out);
        return (
          <div key={src} style={{
            position: 'absolute', left: px - ww / 2, top: py - hh / 2, width: ww, height: hh, overflow: 'hidden',
            borderRadius: mix(10, RING.r, collapse), outline: '1px solid rgba(255,255,255,0.1)', opacity: inT * (1 - ramp(f, 122, 10, EASE.out)),
            zIndex: 10 - i,
          }}>
            <ScreenStill kind={TAKES[src][0]} v={TAKES[src][1]} t={2} w={ww} h={hh} style={{ filter: washFilter(wash) }} />
            <WashTint k={wash} />
          </div>
        );
      })}
      {ringIn > 0 && (
        <div style={{ position: 'absolute', left: RING.cx - RING.w / 2, top: RING.cy - RING.h / 2, width: RING.w, height: RING.h, boxSizing: 'border-box',
          borderRadius: RING.r, border: `${RING.stroke}px solid rgba(255,255,255,0.26)`, opacity: ringIn, zIndex: 20 }} />
      )}
    </AbsoluteFill>
  );
};

// the glyph spray around a send: glyphs and code fragments over the wash (overlay, no background)
export const SendSpray: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <GlyphField from={0} to={18} count={16} seed={4} cy={500} />
      {CODE.slice(0, 6).map((c, i) => {
        const op = ramp(f, 6 + i * 1.5, 3, EASE.out) * (1 - ramp(f, 20 + i, 6, EASE.out));
        return op > 0 ? <div key={c} style={{ position: 'absolute', left: CODE_AT[i * 2][0], top: CODE_AT[i * 2][1], fontFamily: MONO, fontSize: 22, color: CANVAS, opacity: op * 0.7 }}>{c}</div> : null;
      })}
    </AbsoluteFill>
  );
};

// streaks fly in from the left, smeared, and settle on the board's event bars of a window at scale `win`
export const Streaks: React.FC<{ win: number; settle: number; fade: [number, number] }> = ({ win, settle, fade }) => {
  const f = useCurrentFrame();
  const out = 1 - ramp(f, fade[0], fade[1] - fade[0], EASE.out);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        {BOARD_BARS.map((_, i) => {
          const t = ramp(f, hash(i, 2) * 8, settle - hash(i, 2) * 8, EASE.snappy);
          return <filter key={i} id={`st${i}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={`${(4 + (1 - t) * 60).toFixed(1)} ${(4 + (1 - t) * 6).toFixed(1)}`} /></filter>;
        })}
      </svg>
      {BOARD_BARS.map(([x, y, w, tint], i) => {
        const t = ramp(f, hash(i, 2) * 8, settle - hash(i, 2) * 8, EASE.snappy);
        const X = 960 + (x - 960) * win, Y = 540 + (y + 16 - 540) * win, W = w * win;
        const from = -700 - hash(i, 3) * 900;
        return (
          <div key={i} style={{
            position: 'absolute', left: mix(X + from, X, t), top: Y - 15 * win, width: W * mix(2.4, 1, t), height: 30 * win, borderRadius: 10,
            background: TINTS[tint], opacity: 0.85 * out * Math.min(1, f / 3), filter: `url(#st${i})`,
          }} />
        );
      })}
    </AbsoluteFill>
  );
};

// a still of the outgoing shot breaks into tiles on a dotted grid, washing as it goes, uncovering the next shot
export const Mosaic: React.FC<{ src: string; t: number; cols?: number; rows?: number; span?: number }> = ({ src, t: takeT, cols = 8, rows = 5, span = 22 }) => {
  const f = useCurrentFrame();
  const tw = 1920 / cols, th = 1080 / rows;
  const wash = ramp(f, 0, 8, EASE.out) * 0.75;
  const gridOp = ramp(f, 2, 4, EASE.out) * (1 - ramp(f, span - 4, 6, EASE.out));
  const [kind, v] = TAKES[src];
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const at = 4 + hash(i, 7) * (span - 12);
        const t = ramp(f, at, 8, EASE.exit);
        if (t >= 1) return null;
        return (
          <div key={i} style={{
            position: 'absolute', left: c * tw, top: r * th, width: tw, height: th, overflow: 'hidden',
            transform: `scale(${(1 - t).toFixed(3)})`, opacity: 1 - t * 0.6,
          }}>
            <ScreenStill kind={kind} v={v} t={takeT} w={1920} h={1080} style={{ left: -c * tw, top: -r * th, filter: washFilter(wash) }} />
            <div style={{ position: 'absolute', left: -c * tw, top: -r * th, width: 1920, height: 1080 }}><WashTint k={wash} /></div>
          </div>
        );
      })}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: gridOp }}>
        {Array.from({ length: cols - 1 }, (_, c) => <line key={`c${c}`} x1={(c + 1) * tw} x2={(c + 1) * tw} y1={0} y2={1080} stroke="rgba(255,255,255,0.22)" strokeWidth={1} />)}
        {Array.from({ length: rows - 1 }, (_, r) => <line key={`r${r}`} y1={(r + 1) * th} y2={(r + 1) * th} x1={0} x2={1920} stroke="rgba(255,255,255,0.22)" strokeWidth={1} />)}
        {Array.from({ length: (cols - 1) * (rows - 1) }, (_, i) => (
          <circle key={i} cx={((i % (cols - 1)) + 1) * tw} cy={(Math.floor(i / (cols - 1)) + 1) * th} r={3.5} fill="rgba(255,255,255,0.8)" />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
