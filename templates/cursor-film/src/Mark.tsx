import React from 'react';
import {BRAND} from './brand';

// The brand mark from brand.ts, flat. `parts` picks which pieces show: the film draws the ring alone and lets the
// cursor character land in the dot's seat.
export const DOT = BRAND.mark.dot;
export const Mark: React.FC<{size: number; ink: string; parts?: ('ring' | 'dot')[]; style?: React.CSSProperties}> = ({size, ink, parts = ['ring', 'dot'], style}) => (
  <svg width={size} height={size} viewBox={BRAND.mark.viewBox} style={{display: 'block', overflow: 'visible', ...style}}>
    {parts.includes('ring') && BRAND.mark.paths.map((d, i) => <path key={i} d={d} fill={ink} fillRule="evenodd" />)}
    {parts.includes('dot') && <circle {...DOT} fill={ink} />}
  </svg>
);
