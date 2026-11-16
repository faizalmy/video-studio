import React from 'react';
import { EASE, ramp } from './Polish';

// the system arrow pointer; (x, y) is the tip
export const Pointer: React.FC<{ x: number; y: number; scale?: number; press?: number; opacity?: number }> = ({ x, y, scale = 1.6, press = 0, opacity = 1 }) => (
  <svg width={28} height={28} viewBox="0 0 28 28" style={{
    position: 'absolute', left: x - 2, top: y - 1, opacity, overflow: 'visible', zIndex: 20,
    transformOrigin: '2px 1px', transform: `scale(${(scale * (1 - 0.16 * press)).toFixed(4)})`,
    filter: 'drop-shadow(0 0.6px 0.6px rgba(10,10,10,0.35)) drop-shadow(0 3px 4px rgba(10,10,10,0.22))',
  }}>
    <path d="M2 1 L2 23 L8 17.5 L11.5 25 L15.5 23.2 L12 15.8 L20 15 Z" fill="#111111" stroke="#ffffff" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

// press curve around a click frame: down over 2f, back over 6f
export const pressAt = (f: number, at: number) => {
  const p = f - at;
  if (p <= -2 || p >= 8) return 0;
  return p < 1 ? ramp(p, -2, 3, EASE.swift) : 1 - ramp(p, 1, 6, EASE.overshoot);
};
