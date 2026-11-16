// sharpen-words.tsx: Words, a line whose words land one per `step` frames: each rises 0.32em, sharpens from a 12px blur and
// passes through a faint grey before full ink; with `out` they lift and blur away a frame apart. Props: text, style,
// delay, step (a sixteenth note: clock.T / 4), out, floor. Card: sharpen-words. Layout is fixed from frame 0 (no reflow);
// floor > 0 keeps words that have not landed faintly readable, for a line that must be on screen from the first frame.
import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const settle = Easing.out(Easing.cubic);

export const Words: React.FC<{ text: string; style: React.CSSProperties; delay?: number; step?: number; out?: number; floor?: number }> = ({
  text, style, delay = 0, step = 3.6, out, floor = 0,
}) => {
  const fr = useCurrentFrame();
  const words = text.split(' ');
  return (
    <div style={style}>
      {words.map((w, i) => {
        const t = fr - delay - i * step;
        let blur = interpolate(t, [0, 10], [12, 0], { ...clamp, easing: settle });
        let y = interpolate(t, [0, 12], [0.32, 0], { ...clamp, easing: settle });
        let o = Math.max(floor, interpolate(t, [0, 3, 12], [0, 0.32, 1], clamp));
        if (out !== undefined) {
          const u = fr - out - i;
          blur += interpolate(u, [0, 7], [0, 12], clamp);
          y -= interpolate(u, [0, 7], [0, 0.25], { ...clamp, easing: Easing.in(Easing.cubic) });
          o *= interpolate(u, [0, 7], [1, 0], clamp);
        }
        return (
          <span key={i} style={{ filter: blur > 0.05 ? `blur(${blur}px)` : undefined, opacity: o, transform: `translateY(${y}em)`, display: 'inline-block', whiteSpace: 'pre' }}>
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </div>
  );
};
