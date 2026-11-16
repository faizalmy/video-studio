// morph-window.tsx: Win, a rounded window onto full-frame content that morphs through keyframes (dot, panel, circle, card)
// and turns into a solid dot as it gets small. Props: ts (frames), w, h, r, cx, cy (one value per ts; cx/cy default to the
// frame centre, so a window can open from an off-centre point), bg, edge, dot colour, dotSize, dotBelow.
// Card: morph-window-dot. Keyframes usually sit on beats: ts={[0, beat(1), beat(7), beat(8)]}.
import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
// expo-like in-out: the shape leaves quickly and settles softly
export const morphEase = Easing.bezier(0.83, 0, 0.17, 1);
const kf = (fr: number, ts: number[], vs: number[]) => interpolate(fr, ts, vs, { ...clamp, easing: morphEase });

export const Win: React.FC<{
  ts: number[]; w: number[]; h: number[]; r: number[]; cx?: number[]; cy?: number[];
  bg: string; edge?: boolean; dot?: string;
  dotSize?: number; // the window's size when it is the dot: the fill is solid ink from here down (must be < dotBelow)
  dotBelow?: number; children?: React.ReactNode;
}> = ({ ts, w, h, r, cx, cy, bg, edge, dot = '#121311', dotSize = 18, dotBelow = 150, children }) => {
  const fr = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const ww = kf(fr, ts, w);
  const hh = kf(fr, ts, h);
  const rr = kf(fr, ts, r);
  const xx = cx ? kf(fr, ts, cx) : W / 2;
  const yy = cy ? kf(fr, ts, cy) : H / 2;
  const left = xx - ww / 2;
  const top = yy - hh / 2;
  // under dotBelow px the content fades into a solid dot, fully ink by dotSize, so a tiny window reads as a mark, not a crumb of UI
  const ink = interpolate(Math.min(ww, hh), [dotSize, dotBelow], [1, 0], clamp);
  return (
    <div style={{
      position: 'absolute', left, top, width: ww, height: hh, borderRadius: rr, overflow: 'hidden', background: bg,
      // self-coloured edge plus a tight low shadow, fading as it becomes a dot
      boxShadow: edge && ink < 1 ? `0 0 0 1px rgba(18,19,17,${0.07 * (1 - ink)}), 0 2px 6px rgba(18,19,17,${0.07 * (1 - ink)})` : undefined,
    }}>
      {/* content stays laid out at full frame size, so the window crops it instead of squeezing it */}
      <div style={{ position: 'absolute', left: -left, top: -top, width: W, height: H }}>{children}</div>
      <div style={{ position: 'absolute', inset: 0, background: dot, opacity: ink }} />
    </div>
  );
};
