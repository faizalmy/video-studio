// take.tsx: a recorded screen take as a shot. TakeShot crops the take to cover the frame, with a travelling crop, a slow
// push, a floating window that grows to full bleed, a colour wash in or out, and a horizontal whip in or out.
// Props: see TakeShot. Also exports washFilter, WashTint, WhipBlur. Cards: take-shot, wash-transition, whip-pan.
// OffthreadVideo, not Html5Video: Html5Video seeks land on neighbouring frames in a render and the take jitters.
import React, { useId } from 'react';
import { OffthreadVideo, useCurrentFrame, useVideoConfig } from 'remotion';
import { EASE, mix, ramp } from './polish';

export type Crop = { x: number; y: number; w: number; h: number };

// The wash: the frame inverted into pale colour and smeared, k 0..1. Pair with WashTint for the hue.
export const washFilter = (k: number) =>
  k <= 0.001 ? undefined
    : `invert(${(0.9 * k).toFixed(3)}) hue-rotate(${(160 * k).toFixed(1)}deg) saturate(${(1 + 2.6 * k).toFixed(2)}) contrast(${(1 - 0.25 * k).toFixed(3)}) blur(${(26 * k).toFixed(1)}px)`;

// The wash's colour, laid over the inverted frame in 'color' blend so the shot's own light and shape stay and only the
// hue changes. Transition-only: it lives a few frames, never as a resting background. Must share the stacking context
// of the image it tints. colors = four stops (three spots and a base).
export const WASH_COLORS: [string, string, string, string] = ['#e8a46a', '#93c6dc', '#d99aae', '#e6c08f'];
export const WashTint: React.FC<{ k: number; colors?: [string, string, string, string] }> = ({ k, colors = WASH_COLORS }) => k <= 0.001 ? null : (
  <div style={{
    position: 'absolute', inset: 0, mixBlendMode: 'color', opacity: Math.min(1, k * 1.3),
    background: `radial-gradient(60% 70% at 18% 28%, ${colors[0]}, transparent 70%), radial-gradient(55% 60% at 82% 22%, ${colors[1]}, transparent 72%), radial-gradient(70% 70% at 62% 88%, ${colors[2]}, transparent 70%), ${colors[3]}`,
  }} />
);

// A horizontal-only blur (SVG), so a whip smears along its travel and not up and down
export const WhipBlur: React.FC<{ id: string; amount: number }> = ({ id, amount }) => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <filter id={id} x="-20%" y="0%" width="140%" height="100%"><feGaussianBlur stdDeviation={`${amount.toFixed(1)} 0`} /></filter>
  </svg>
);

export const TakeShot: React.FC<{
  src: string;             // the take, e.g. staticFile('take/a.mp4'); encode with a keyframe every ~15 frames for clean seeks
  size: { w: number; h: number }; // the take's pixel size
  at: number;              // take second the shot starts on
  rate?: number;           // playback speed
  crop?: Crop;             // in take px; default the whole take
  crop2?: Crop;            // the crop travels to this one over cropAt
  cropAt?: [number, number];
  push?: [number, number]; // scale over the shot, about the crop centre
  win?: [number, number];  // window scale from, to (1 = full bleed) over winAt
  winAt?: [number, number];
  wash?: [number, number]; // frames the wash takes to clear at the start, and to build at the end
  whip?: [number, number]; // frames of whip in from the right, and out to the left
  fadeIn?: number;
  bg?: string;             // shows around a floating window
}> = ({ src, size, at, rate = 1, crop, crop2, cropAt = [0, 30], push = [1, 1.035], win, winAt = [0, 20], wash = [0, 0], whip = [0, 0], fadeIn = 0, bg = '#0b0d0c' }) => {
  const f = useCurrentFrame();
  const { fps, width: FW, height: FH, durationInFrames: dur } = useVideoConfig();
  const id = `whip${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const c0 = crop ?? { x: 0, y: 0, w: size.w, h: size.h };

  const ct = crop2 ? ramp(f, cropAt[0], cropAt[1] - cropAt[0], EASE.smooth) : 0;
  const c = crop2 ? { x: mix(c0.x, crop2.x, ct), y: mix(c0.y, crop2.y, ct), w: mix(c0.w, crop2.w, ct), h: mix(c0.h, crop2.h, ct) } : c0;
  const s = Math.max(FW / c.w, FH / c.h); // cover the frame
  const k = mix(push[0], push[1], ramp(f, 0, dur, EASE.linear));
  const left = -c.x * s - (c.w * s - FW) / 2;
  const top = -c.y * s - (c.h * s - FH) / 2;

  const w = win ? mix(win[0], win[1], ramp(f, winAt[0], winAt[1] - winAt[0], EASE.snappy)) : 1;
  const washK = Math.max(wash[0] ? 1 - ramp(f, 0, wash[0], EASE.out) : 0, wash[1] ? ramp(f, dur - wash[1], wash[1], EASE.exit) : 0);
  const wIn = whip[0] ? 1 - ramp(f, 0, whip[0], EASE.snappy) : 0;
  const wOut = whip[1] ? ramp(f, dur - whip[1], whip[1], (t) => t * t) : 0;
  const dx = (wIn - wOut) * FW * 0.57;
  const smear = (wIn + wOut) * 90;

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', opacity: fadeIn ? ramp(f, 0, fadeIn, EASE.out) : 1 }}>
      {smear > 0.5 && <WhipBlur id={id} amount={smear} />}
      <div style={{
        position: 'absolute', inset: 0, overflow: 'hidden', background: bg,
        transform: `translateX(${dx.toFixed(1)}px) scale(${w.toFixed(4)})`,
        borderRadius: w < 0.999 ? 16 / w : 0, outline: w < 0.999 ? `${(1 / w).toFixed(2)}px solid rgba(255,255,255,0.12)` : undefined,
        filter: smear > 0.5 ? `url(#${id})` : undefined,
      }}>
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${k.toFixed(4)})`, transformOrigin: '50% 50%', filter: washFilter(washK) }}>
          <OffthreadVideo src={src} trimBefore={Math.round(at * fps)} playbackRate={rate} muted
            style={{ position: 'absolute', left, top, width: size.w * s, height: size.h * s, maxWidth: 'none' }} />
        </div>
        <WashTint k={washK} />
      </div>
    </div>
  );
};
