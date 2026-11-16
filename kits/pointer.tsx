// pointer.tsx: Pointer, a plain arrow cursor gliding between keyed points with eased moves; each click dips it and grows
// one soft tonal ring from the tip. Props: keys ([frame, x, y][], tip position in parent px), clicks (frames), from, to,
// fill, rim. Card: pointer-glide. Drawn, never a screen crop (crops carry the page behind them).
import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const glide = Easing.bezier(0.45, 0, 0.2, 1);

export const Pointer: React.FC<{ keys: [number, number, number][]; clicks?: number[]; from?: number; to?: number; fill?: string; rim?: string; scale?: number }> = ({
  keys, clicks = [], from = 0, to = Infinity, fill = '#000000', rim = '#ffffff', scale = 1,
}) => {
  const t = useCurrentFrame();
  if (t < from || t >= to) return null;
  const at = keys.map((k) => k[0]);
  const x = keys.length > 1 ? interpolate(t, at, keys.map((k) => k[1]), { ...clamp, easing: glide }) : keys[0][1];
  const y = keys.length > 1 ? interpolate(t, at, keys.map((k) => k[2]), { ...clamp, easing: glide }) : keys[0][2];
  const press = clicks.reduce((m, c) => Math.max(m, interpolate(t, [c - 3, c, c + 5], [0, 1, 0], clamp)), 0);
  const e = Math.min(6, (to - from) / 2.5); // fade length, shortened for short visits (keys must stay strictly increasing)
  const fade = to === Infinity ? interpolate(t, [from, from + 6], [0, 1], clamp) : interpolate(t, [from, from + e, to - e, to], [0, 1, 1, 0], clamp);
  // a soft ring grows out of the tip on each click and fades: dark grey, tonal, no glow
  const pulses = clicks
    .map((c) => (t - c) / 16)
    .filter((k) => k >= 0 && k <= 1)
    .map((k, i) => {
      const r = (14 + k * 46) * scale;
      return <div key={i} style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, boxSizing: 'border-box', borderRadius: '50%', border: `${(6 - k * 4) * scale}px solid rgba(40,40,40,${0.45 * (1 - k)})` }} />;
    });
  return (
    <>
      {pulses}
      <svg width={54 * scale} height={78 * scale} viewBox="0 0 26 37.5"
        style={{ position: 'absolute', left: x - 4 * scale, top: y - 4 * scale, overflow: 'visible', transform: `scale(${1 - press * 0.12})`, transformOrigin: `${4 * scale}px ${4 * scale}px`, opacity: fade }}>
        <path d="M2 2 L2 29.5 L8.6 23.4 L12.9 33.4 L17.6 31.4 L13.4 21.6 L22.4 21.6 Z" fill={fill} stroke={rim} strokeWidth={1.8} strokeLinejoin="round" />
      </svg>
    </>
  );
};
