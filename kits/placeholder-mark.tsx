// placeholder-mark.tsx: PlaceholderMark, a neutral geometric stand-in logo (a ring and a bar) for templates and examples
// until the user's own mark from their brand profile goes in. Props: size, ink, accent. Used by templates and fx Opener.
// Never ship it as a real brand's logo.
import React from 'react';

export const PlaceholderMark: React.FC<{ size?: number; ink?: string; accent?: string; style?: React.CSSProperties }> = ({
  size = 96, ink = '#151515', accent, style,
}) => (
  // 100-unit box: ring outer edge 12-71, a 6-unit gap, bar 77-88, so the pair's box is centred on 50 both ways
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: 'block', ...style }} aria-hidden>
    <circle cx={41.5} cy={50} r={24} fill="none" stroke={ink} strokeWidth={11} />
    <rect x={77} y={26} width={11} height={48} rx={5.5} fill={accent ?? ink} />
  </svg>
);
