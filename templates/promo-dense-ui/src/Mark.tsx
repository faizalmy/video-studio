// Placeholder mark: a dot plus a rounded bar, drawn from BRAND.mark. Swap the geometry (or this component) for
// your own mark; the opener's collapse and the brand build read their targets from markParts().
import React from 'react';
import { BRAND } from './brand';

export const Mark: React.FC<{ size: number; color?: string; style?: React.CSSProperties }> = ({ size, color = BRAND.palette.ink, style }) => {
  const { dot, bar } = BRAND.mark;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
      <rect x={bar.x} y={bar.y} width={bar.w} height={bar.h} rx={bar.r} fill={color} />
      <circle cx={dot.cx} cy={dot.cy} r={dot.r} fill={color} />
    </svg>
  );
};

// the mark's parts in px, for a mark `size` px wide centred on (cx, cy)
export const markParts = (size: number, cx: number, cy: number) => {
  const k = size / 100, x0 = cx - size / 2, y0 = cy - size / 2;
  const { dot, bar } = BRAND.mark;
  return {
    dot: { cx: x0 + dot.cx * k, cy: y0 + dot.cy * k, r: dot.r * k },
    bar: { x: x0 + bar.x * k, y: y0 + bar.y * k, w: bar.w * k, h: bar.h * k, r: bar.r * k, cx: x0 + (bar.x + bar.w / 2) * k, cy: y0 + (bar.y + bar.h / 2) * k },
  };
};

// the lockup geometry shared by the opener (match cut target) and the brand build
export const MARK_SIZE = 193.3;
export const MARK_CY = 494.65;
export const MARK_STROKE = 7.43;
// the bar outline the wall collapses into = the brand build at its frame 38 (mark centred, outline drawn)
export const RING = (() => {
  const b = markParts(MARK_SIZE, 960, MARK_CY).bar;
  return { cx: b.cx, cy: b.cy, w: b.w + MARK_STROKE, h: b.h + MARK_STROKE, r: b.r + MARK_STROKE / 2, stroke: MARK_STROKE };
})();
