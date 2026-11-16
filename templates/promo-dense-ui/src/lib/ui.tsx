// Shared look: the grained dark stage, the pointer and its press curve. Fonts and colours come from brand.ts.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { BRAND } from '../brand';
import { EASE, Grain, ramp } from './Polish';

export const SANS = BRAND.font.body;
export const MONO = BRAND.font.mono;

// grain holds still: re-seeding it every 2 frames read as flicker across the dark stage
const STATIC_GRAIN = 1e9;

export const Stage: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: BRAND.palette.canvas, fontFamily: SANS, overflow: 'hidden' }}>
    {children}
    <Grain opacity={0.07} blend="soft-light" step={STATIC_GRAIN} />
  </AbsoluteFill>
);

// arrow pointer; (x, y) is the tip
export const Pointer: React.FC<{ x: number; y: number; scale?: number; press?: number; opacity?: number }> = ({ x, y, scale = 1.6, press = 0, opacity = 1 }) => (
  <svg width={28} height={28} viewBox="0 0 28 28" style={{
    position: 'absolute', left: x - 2, top: y - 1, opacity, overflow: 'visible', zIndex: 20,
    transformOrigin: '2px 1px', transform: `scale(${(scale * (1 - 0.16 * press)).toFixed(4)})`,
    filter: 'drop-shadow(0 0.6px 0.6px rgba(10,10,10,0.35)) drop-shadow(0 2px 2px rgba(10,10,10,0.2))',
  }}>
    <path d="M2 1 L2 23 L8 17.5 L11.5 25 L15.5 23.2 L12 15.8 L20 15 Z" fill="#111111" stroke="#ffffff" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

// press curve around a click frame: down over 2f, overshoot back over 6f
export const pressAt = (f: number, at: number) => {
  const p = f - at;
  if (p <= -2 || p >= 8) return 0;
  return p < 1 ? ramp(p, -2, 3, EASE.swift) : 1 - ramp(p, 1, 6, EASE.overshoot);
};
