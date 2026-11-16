// card-swing.tsx: swing(), a style for a panel (card, its label, its line as one) that swings in on rotateY from the
// right, keeps a slight turn while held, and swings out to the left on the next beat. Props (args): frame, len (shot
// frames), enter, exit, opts {half (frames each side of the cut, default 7), pivot [x, y], angle, travel}.
// Card: card-swing-beat. Put the panel in an AbsoluteFill with perspective (~1800) and transformStyle preserve-3d.
import type React from 'react';
import { Easing, interpolate } from 'remotion';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const settle = Easing.out(Easing.cubic);

export const swing = (
  fr: number, len: number, enter: boolean, exit: boolean,
  { half = 7, pivot = [540, 960], angle = 78, travel = 460 }: { half?: number; pivot?: [number, number]; angle?: number; travel?: number } = {},
): React.CSSProperties => {
  // the outgoing panel leaves over `half` frames before the cut, the next arrives over `half` after, so each swing is 2 * half
  const e = enter ? interpolate(fr, [0, 2 * half], [0, 1], { ...clamp, easing: settle }) : 1;
  const x = exit ? interpolate(fr, [len - 2 * half, len], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) }) : 0;
  const drift = Math.sin(fr / 36) * 2.2; // the held panel keeps turning slightly
  const ry = -7 + drift - angle * (1 - e) + angle * x;
  const tx = travel * (1 - e) - travel * x;
  const o = interpolate(e, [0, 0.35], [0, 1], clamp) * interpolate(x, [0.2, 0.6], [1, 0], clamp);
  return {
    transformOrigin: `${pivot[0]}px ${pivot[1]}px`,
    transform: `translateX(${tx}px) rotateY(${ry}deg) rotateX(4deg) rotateZ(${1.4 + drift * 0.3}deg)`,
    opacity: o,
  };
};
