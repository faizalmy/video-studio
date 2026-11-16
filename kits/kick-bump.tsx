// kick-bump.tsx: the whole frame takes each kick as a small decaying scale pulse (1 + amount * (1 - phase)^3), and stays
// dead still inside the holds you list. Props: clock (from makeClock), still ([from, to] story beats), until (story beat
// the kick stops for good), amount (default 0.008). Card: kick-bump-hold (brand films only, ledger B5).
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { Clock } from './clock';

export const KickBump: React.FC<{
  clock: Clock;
  still?: [number, number][];
  until?: number;
  amount?: number;
  children: React.ReactNode;
}> = ({ clock, still = [], until = Infinity, amount = 0.008, children }) => {
  const f = useCurrentFrame();
  const { real, T, offsetFrames } = clock;
  const held = still.some(([a, c]) => f >= real(a) && f < real(c));
  // one music beat lasts T film frames; phase 0 is the kick
  const phase = ((((f - offsetFrames) % T) + T) % T) / T;
  const kick = f >= offsetFrames && f < (until === Infinity ? Infinity : real(until)) && !held ? Math.pow(1 - phase, 3) : 0;
  return <AbsoluteFill style={{ transform: `scale(${1 + amount * kick})` }}>{children}</AbsoluteFill>;
};
