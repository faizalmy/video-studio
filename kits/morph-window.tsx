// morph-window.tsx: Win, a rounded window onto full-frame content that morphs through keyframes (dot, panel, circle, card)
// and turns into a solid dot as it gets small. Props: ts (frames), w, h, r, cy (one value per ts), bg, edge, dot colour.
// Card: morph-window-dot. Keyframes usually sit on beats: ts={[0, beat(1), beat(7), beat(8)]}.
import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
// expo-like in-out: the shape leaves quickly and settles softly
export const morphEase = Easing.bezier(0.83, 0, 0.17, 1);
const kf = (fr: number, ts: number[], vs: number[]) => interpolate(fr, ts, vs, { ...clamp, easing: morphEase });

export const Win: React.FC<{
  ts: number[]; w: number[]; h: number[]; r: number[]; cy?: number[];
  bg: string; edge?: boolean; dot?: string; dotBelow?: number; children?: React.ReactNode;
}> = ({ ts, w, h, r, cy, bg, edge, dot = '#121311', dotBelow = 150, children }) => {
  const fr = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const ww = kf(fr, ts, w);
  const hh = kf(fr, ts, h);
  const rr = kf(fr, ts, r);
  const yy = cy ? kf(fr, ts, cy) : H / 2;
  const left = W / 2 - ww / 2;
  const top = yy - hh / 2;
  // under dotBelow px the content fades into a solid dot, so a tiny window reads as a mark, not a crumb of UI
  const ink = interpolate(Math.min(ww, hh), [18, dotBelow], [1, 0], clamp);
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
