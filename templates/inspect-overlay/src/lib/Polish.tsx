// Derived from video-shotcraft (Apache-2.0), modified: trimmed to the pieces this template uses and comments
// rewritten in English. See ATTRIBUTION.md.
//
// Finishing helpers: a cubic-bezier easing, named easing presets, a frame ramp and a directional motion blur. Every
// one is a pure function of props and frame, so renders are deterministic (no Math.random, no Date).
import React from 'react';

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

// cubic-bezier(x1,y1,x2,y2) -> (t) => number, same as CSS; Newton-Raphson, falling back to bisection.
// x1/x2 must sit in [0,1]; y may leave it (anticipation, overshoot). t is clamped to [0,1].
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

// named presets: entrances (snappy), moves (smooth), exits (exit), overshoot for pops
export const EASE = {
  snappy: bezier(0.16, 1, 0.3, 1), // strong ease-out (about expo-out): entrances, a fast push landing
  out: bezier(0.22, 1, 0.36, 1), // softer ease-out (about quint-out): secondary entrances, follows
  smooth: bezier(0.65, 0, 0.35, 1), // symmetric in-out: swaps, camera pans
  swift: bezier(0.4, 0, 0.2, 1), // asymmetric in-out (quick start, very soft landing): general moves
  exit: bezier(0.7, 0, 0.84, 0), // strong ease-in (about quart-in): exits
  overshoot: bezier(0.34, 1.45, 0.64, 1), // about 8% past, then back: pops (never on product UI)
  linear: (t: number) => clamp01(t),
};

// progress of `frame` through [start, start + dur], eased and clamped: the timeline primitive of every move
export const ramp = (frame: number, start: number, dur: number, ease: (t: number) => number = EASE.snappy) =>
  ease(clamp01((frame - start) / Math.max(1e-6, dur)));

// linear mix a -> b (t not clamped, so overshoot values pass through)
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Directional motion blur: wraps a moving layer and blurs it along its velocity (px per frame); no filter when it is
// still. The outer layer rotates to the motion direction, an SVG blur works on the local x axis only, the inner layer
// rotates back. Fills its parent (absolute, inset 0). `amount` is blur per 1 px/frame of speed, `max` caps it.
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
