// polish.tsx: easing and finish helpers other kits may import: bezier, EASE (snappy, out, smooth, swift, exit, anticip,
// overshoot, linear), ramp, mix, clamp01, velocity, Grain, Vignette, SpeedBlur. Used by most cards (motion.md easing).
// NOTE: this ramp is (frame, start, DURATION, ease); clock.ts's ramp is (frame, from, TO, ease).
// Derived from video-shotcraft (Apache-2.0), modified: see kits/ATTRIBUTION.md. This file stays under Apache-2.0.
import React from 'react';
import { useCurrentFrame } from 'remotion';

// ---------- easing ----------

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

// cubic-bezier(x1, y1, x2, y2) as (t) => number, same meaning as CSS. Newton-Raphson, falls back to bisection.
// x1 and x2 must be in [0, 1]; y may leave it (anticipation, overshoot). t is clamped to [0, 1].
export const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  if (x1 === y1 && x2 === y2) return (t: number) => clamp01(t);
  const ax = 1 - 3 * x2 + 3 * x1, bx = 3 * x2 - 6 * x1, cx = 3 * x1;
  const ay = 1 - 3 * y2 + 3 * y1, by = 3 * y2 - 6 * y1, cy = 3 * y1;
  const sx = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sy = (u: number) => ((ay * u + by) * u + cy) * u;
  const dx = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  const solve = (x: number) => {
    let u = x;
    for (let i = 0; i < 8; i++) {
      const err = sx(u) - x;
      if (Math.abs(err) < 1e-7) return u;
      const d = dx(u);
      if (Math.abs(d) < 1e-6) break;
      u -= err / d;
    }
    let lo = 0, hi = 1;
    u = x;
    for (let i = 0; i < 40; i++) {
      const v = sx(u);
      if (Math.abs(v - x) < 1e-7) break;
      if (v < x) lo = u; else hi = u;
      u = (lo + hi) / 2;
    }
    return u;
  };
  return (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : sy(solve(t)));
};

// Named presets (entrance snappy, swap smooth, leave exit, wind-up anticip, pop overshoot)
export const EASE = {
  snappy: bezier(0.16, 1, 0.3, 1), // strong ease-out (about expo-out): entrances, a push that lands
  out: bezier(0.22, 1, 0.36, 1), // softer ease-out (about quint-out): secondary elements, followers
  smooth: bezier(0.65, 0, 0.35, 1), // symmetric in-out: swaps, camera pans
  swift: bezier(0.4, 0, 0.2, 1), // asymmetric in-out (quick start, soft landing): general moves
  exit: bezier(0.7, 0, 0.84, 0), // strong ease-in (about quart-in): leaving, flung out of frame
  anticip: bezier(0.5, -0.32, 0.25, 1), // pulls back about 5% first: the wind-up before a big move
  overshoot: bezier(0.34, 1.45, 0.64, 1), // passes about 8% then settles: brand pops only, never product UI
  linear: (t: number) => clamp01(t),
};

// Segment progress: frame normalised over [start, start + dur], eased, clamped. The timing primitive for every move.
export const ramp = (frame: number, start: number, dur: number, ease: (t: number) => number = EASE.snappy) =>
  ease(clamp01((frame - start) / Math.max(1e-6, dur)));

// Linear mix a to b (t not clamped, so overshoot and anticip values pass through)
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Speed per frame by central difference f(frame + 0.5) - f(frame - 0.5). Feeds SpeedBlur.
export const velocity = (f: (frame: number) => number, frame: number) => f(frame + 0.5) - f(frame - 0.5);

// ---------- overlays ----------

const rgb = (hex: string) => {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  const n = parseInt(f, 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Grain tile cache: one seamless data-URI tile per feTurbulence seed (6 seeds), so the browser rasterises each once
const grainCache = new Map<string, string>();
const grainTile = (variant: number, tile: number, freq: number) => {
  const key = `${variant}|${tile}|${freq}`;
  const hit = grainCache.get(key);
  if (hit) return hit;
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${tile}' height='${tile}'>` +
    `<filter id='g' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'>` +
    `<feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='2' seed='${variant * 17 + 3}' stitchTiles='stitch'/>` +
    `<feColorMatrix type='matrix' values='0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 0 1'/>` +
    `<feComponentTransfer><feFuncR type='linear' slope='2.4' intercept='-0.7'/><feFuncG type='linear' slope='2.4' intercept='-0.7'/>` +
    `<feFuncB type='linear' slope='2.4' intercept='-0.7'/></feComponentTransfer></filter>` +
    `<rect width='100%' height='100%' filter='url(#g)'/></svg>`;
  const url = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  grainCache.set(key, url);
  return url;
};

// Film grain: a grey noise layer filling its parent (absolute, inset 0); texture and offset change every `step` frames,
// deterministically. Light scenes opacity 0.04-0.08, dark 0.06-0.12; blend defaults to overlay (try soft-light on dark).
// Place it over the background it textures and UNDER text and UI (taste: grain never sits on content people read).
export const Grain: React.FC<{
  opacity?: number; step?: number; scale?: number; freq?: number;
  blend?: React.CSSProperties['mixBlendMode']; style?: React.CSSProperties;
}> = ({ opacity = 0.06, step = 2, scale = 1, freq = 0.85, blend = 'overlay', style }) => {
  const frame = useCurrentFrame();
  const k = Math.floor(frame / Math.max(1, step));
  const tile = 256;
  const ox = Math.floor(hash(k * 3 + 1) * tile);
  const oy = Math.floor(hash(k * 7 + 2) * tile);
  return (
    <div style={{
      position: 'absolute', inset: 0, pointerEvents: 'none', opacity, mixBlendMode: blend,
      backgroundImage: grainTile(k % 6, tile, freq), backgroundSize: `${tile * scale}px ${tile * scale}px`,
      backgroundPosition: `${ox}px ${oy}px`, ...style,
    }} />
  );
};

// Vignette: a radial darkening of the edges, filling its parent. strength = corner opacity (0.2 light, 0.4 medium,
// 0.6 heavy); inner = clear centre radius (0-1); color = a tinted dark, not pure black; cx, cy move the light centre (0-1).
export const Vignette: React.FC<{
  strength?: number; inner?: number; color?: string; cx?: number; cy?: number; style?: React.CSSProperties;
}> = ({ strength = 0.35, inner = 0.5, color = '#0b0c0c', cx = 0.5, cy = 0.46, style }) => {
  const c = rgb(color);
  const mid = inner + (1 - inner) * 0.55;
  return (
    <div style={{
      position: 'absolute', inset: 0, pointerEvents: 'none',
      background: `radial-gradient(ellipse 72% 72% at ${cx * 100}% ${cy * 100}%, rgba(${c},0) ${inner * 100}%, ` +
        `rgba(${c},${(strength * 0.32).toFixed(3)}) ${(mid * 100).toFixed(1)}%, rgba(${c},${strength.toFixed(3)}) 100%), ` +
        `radial-gradient(ellipse 100% 100% at ${cx * 100}% ${cy * 100}%, rgba(${c},0) 60%, rgba(${c},${(strength * 0.6).toFixed(3)}) 100%)`,
      ...style,
    }} />
  );
};

// Directional motion blur: wrap a moving object; a gaussian smear along its travel, scaled by speed (px per frame).
// No filter when speed is near 0. How: the outer layer rotates to the travel direction, an SVG blur runs on local x only,
// the inner layer rotates back, so any direction works. Fills its parent (children position themselves).
// amount = blur per 1 px/frame of speed (default 0.45), capped at max. Feed it velocity(); only on fast segments.
export const SpeedBlur: React.FC<{
  vx: number; vy?: number; amount?: number; max?: number; children: React.ReactNode; style?: React.CSSProperties;
}> = ({ vx, vy = 0, amount = 0.45, max = 36, children, style }) => {
  const rid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const speed = Math.hypot(vx, vy);
  const sd = Math.min(max, speed * amount);
  const fill: React.CSSProperties = { position: 'absolute', inset: 0 };
  if (sd < 0.35) return <div style={{ ...fill, ...style }}>{children}</div>;
  const deg = (Math.atan2(vy, vx) * 180) / Math.PI;
  const id = `speedblur-${rid}`;
  return (
    <div style={{ ...fill, ...style }}>
      <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden>
        <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${sd.toFixed(2)} 0`} edgeMode="none" />
        </filter>
      </svg>
      <div style={{ ...fill, transform: `rotate(${deg}deg)`, filter: `url(#${id})` }}>
        <div style={{ ...fill, transform: `rotate(${-deg}deg)` }}>{children}</div>
      </div>
    </div>
  );
};
