import React from 'react';
import { BRAND } from './brand';

// The brand mark from brand.ts, flat (no extrusion, no glow).
export const Mark: React.FC<{ size: number; ink: string; style?: React.CSSProperties }> = ({ size, ink, style }) => (
  <svg width={size} height={size} viewBox={BRAND.mark.viewBox} style={{ display: 'block', overflow: 'visible', ...style }}>
    {BRAND.mark.paths.map((d, i) => <path key={i} d={d} fill={ink} fillRule="evenodd" />)}
    <circle {...BRAND.mark.dot} fill={ink} />
  </svg>
);
