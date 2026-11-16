// Take framing: the camera language of the promo. A crop (in take px, 3840x2410) is scaled to cover the frame;
// it can travel (macro to full), push, land as a floating window or grow to full bleed, wash in and out, and whip.
// The placeholder screens stand in for live takes: to use a real take, render
// <OffthreadVideo src={staticFile(`take/${name}.mp4`)} trimBefore={Math.round(at * fps)} playbackRate={rate} muted />
// in place of <ScreenBase> below (same left/top/width/height).
import React, { useId } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND } from '../brand';
import { EASE, mix, ramp } from './Polish';
import { BASE, ScreenBase, ScreenKind } from './screens';

export const TAKE = { w: 3840, h: 2410 };
export type Crop = { x: number; y: number; w: number; h: number };
// the page below the browser bar (take px y 221)
export const PAGE: Crop = { x: 0, y: 221, w: 3840, h: 2160 };

// take name -> placeholder screen; rename to your own takes
export const TAKES: Record<string, [ScreenKind, number]> = {
  shell: ['overview', 0], board: ['board', 0], rows: ['rows', 0], docs: ['rows', 2], tone: ['chart', 1],
  gallery: ['overview', 3], usage: ['chart', 2], trend: ['chart', 3], home: ['overview', 1],
};

// the wash: the frame itself inverted and smeared, k 0..1
export const washFilter = (k: number) =>
  k <= 0.001 ? undefined
    : `invert(${(0.9 * k).toFixed(3)}) hue-rotate(${(160 * k).toFixed(1)}deg) saturate(${(1 + 2.6 * k).toFixed(2)}) contrast(${(1 - 0.25 * k).toFixed(3)}) blur(${(26 * k).toFixed(1)}px)`;

// the wash's colour, laid over the inverted frame in 'color' blend so the shot's own light and shape stay and only
// the hue changes; must sit in the same stacking context as the image it tints (on a dark UI filters alone go grey)
const [W0, W1, W2, W3] = BRAND.wash;
export const WashTint: React.FC<{ k: number }> = ({ k }) => k <= 0.001 ? null : (
  <div style={{
    position: 'absolute', inset: 0, mixBlendMode: 'color', opacity: Math.min(1, k * 1.3),
    background: `radial-gradient(60% 70% at 18% 28%, ${W0}, transparent 70%), radial-gradient(55% 60% at 82% 22%, ${W1}, transparent 72%), radial-gradient(70% 70% at 62% 88%, ${W2}, transparent 70%), ${W3}`,
  }} />
);

// a horizontal-only blur (SVG), so a whip smears along its travel and not up and down
export const WhipBlur: React.FC<{ id: string; amount: number }> = ({ id, amount }) => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <filter id={id} x="-20%" y="0%" width="140%" height="100%"><feGaussianBlur stdDeviation={`${amount.toFixed(1)} 0`} /></filter>
  </svg>
);

export const TakeShot: React.FC<{
  name: string;            // a key of TAKES
  at: number;              // take second the shot starts on
  rate?: number;           // playback speed
  crop?: Crop;
  crop2?: Crop;            // the crop travels to this one over cropAt
  cropAt?: [number, number];
  push?: [number, number]; // scale over the shot, about the crop centre
  win?: [number, number];  // window scale from, to (1 = full bleed) over winAt
  winAt?: [number, number];
  wash?: [number, number]; // frames the wash takes to clear at the start, and to build at the end
  whip?: [number, number]; // frames of whip in from the right, and out to the left
  fadeIn?: number;         // only for a shot that appears under an overlay; never to hide content
}> = ({ name, at, rate = 1, crop = PAGE, crop2, cropAt = [0, 30], push = [1, 1.035], win, winAt = [0, 20], wash = [0, 0], whip = [0, 0], fadeIn = 0 }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const id = `whip${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [kind, v] = TAKES[name];

  const ct = crop2 ? ramp(f, cropAt[0], cropAt[1] - cropAt[0], EASE.smooth) : 0;
  const c = crop2 ? { x: mix(crop.x, crop2.x, ct), y: mix(crop.y, crop2.y, ct), w: mix(crop.w, crop2.w, ct), h: mix(crop.h, crop2.h, ct) } : crop;
  const s = Math.max(1920 / c.w, 1080 / c.h);
  const k = mix(push[0], push[1], ramp(f, 0, dur, EASE.linear));
  const left = -c.x * s - (c.w * s - 1920) / 2;
  const top = -c.y * s - (c.h * s - 1080) / 2;

  const w = win ? mix(win[0], win[1], ramp(f, winAt[0], winAt[1] - winAt[0], EASE.snappy)) : 1;
  const washK = Math.max(wash[0] ? 1 - ramp(f, 0, wash[0], EASE.out) : 0, wash[1] ? ramp(f, dur - wash[1], wash[1], EASE.exit) : 0);
  const wIn = whip[0] ? 1 - ramp(f, 0, whip[0], EASE.snappy) : 0;
  const wOut = whip[1] ? ramp(f, dur - whip[1], whip[1], (t) => t * t) : 0; // t*t: a strong ease-in reads as a cut
  const dx = wIn * 1100 - wOut * 1100;
  const smear = (wIn + wOut) * 90;

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', opacity: fadeIn ? ramp(f, 0, fadeIn, EASE.out) : 1 }}>
      {smear > 0.5 && <WhipBlur id={id} amount={smear} />}
      <div style={{
        position: 'absolute', inset: 0, overflow: 'hidden', background: BRAND.palette.canvas,
        transform: `translateX(${dx.toFixed(1)}px) scale(${w.toFixed(4)})`,
        borderRadius: w < 0.999 ? 16 / w : 0, outline: w < 0.999 ? `${(1 / w).toFixed(2)}px solid rgba(255,255,255,0.12)` : undefined,
        filter: smear > 0.5 ? `url(#${id})` : undefined,
      }}>
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${k.toFixed(4)})`, transformOrigin: '50% 50%', filter: washFilter(washK) }}>
          <div style={{ position: 'absolute', left, top, width: BASE.w, height: BASE.h, transform: `scale(${((TAKE.w * s) / BASE.w).toFixed(5)})`, transformOrigin: '0 0' }}>
            <ScreenBase kind={kind} v={v} t={at + (f / fps) * rate} />
          </div>
        </div>
        <WashTint k={washK} />
      </div>
    </div>
  );
};
