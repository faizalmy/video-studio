// slot-roll.tsx: Roll, a slot-style counter. Each digit column spins and lands on its digit, left to right, `gap` frames
// apart, the last one on frame `end`; spinning starts `spin` frames before that, with a vertical speed blur.
// Props: value, end, gap (an eighth note: clock.T / 2), spin (two beats: 2 * clock.T), spins. Card: slot-counter.
// A hidden "0" keeps each column on the text baseline, so commas, "+" and units line up. Set lineHeight on the parent.
import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const fade = 'linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)';

export const Roll: React.FC<{ value: number; end: number; gap?: number; spin?: number; spins?: number; locale?: string }> = ({
  value, end, gap = 7, spin = 29, spins = 2, locale = 'en-US',
}) => {
  const fr = useCurrentFrame();
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const str = value.toLocaleString(locale);
  const digits = [...str].filter((c) => /\d/.test(c)).length;
  let di = 0;
  return (
    <>
      {/* vertical-only blurs, one per strength, owned by this counter */}
      <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden>
        {Array.from({ length: 9 }, (_, i) => (
          <filter key={i} id={`vb${id}${i + 1}`} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation={`0 ${(i + 1) * 2}`} />
          </filter>
        ))}
      </svg>
      {[...str].map((c, i) => {
        if (!/\d/.test(c)) return <span key={i}>{c}</span>;
        const k = di++;
        const d = Number(c);
        const land = end - (digits - 1 - k) * gap;
        const start = Math.min(end - spin, land - 1); // long numbers: every column still spins at least a frame
        const roll = (f: number) => interpolate(f, [start, land], [0, d + 10 * (spins + k)], { ...clamp, easing: Easing.out(Easing.cubic) });
        const pos = roll(fr);
        // a streak while spinning, sharp once landed
        const blur = Math.min(Math.abs(pos - roll(fr - 1)) * 7, 9);
        return (
          <span key={i} style={{ display: 'inline-block', position: 'relative', clipPath: 'inset(0 -0.1em)', WebkitMaskImage: fade, maskImage: fade }}>
            <span style={{ visibility: 'hidden' }}>0</span>
            <span style={{ position: 'absolute', left: 0, right: 0, top: `${-(pos % 10)}lh`, textAlign: 'center', filter: blur >= 1 ? `url(#vb${id}${Math.round(blur)})` : undefined }}>
              {Array.from({ length: 11 }, (_, j) => <span key={j} style={{ display: 'block' }}>{j % 10}</span>)}
            </span>
          </span>
        );
      })}
    </>
  );
};
