import React from "react";
import {BRAND} from "./brand";

// Placeholder mark: swap the geometry in brand.ts, or replace this component with your own SVG.
export const Mark: React.FC<{size: number; color?: string; style?: React.CSSProperties}> = ({size, color = BRAND.palette.ink, style}) => {
  const {dot, bar} = BRAND.mark;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
      <circle cx={dot.cx} cy={dot.cy} r={dot.r} fill={color} />
      <rect x={bar.x} y={bar.y} width={bar.w} height={bar.h} rx={bar.r} fill={color} />
    </svg>
  );
};

// Mark plus name, standing in for a logo lockup.
export const Lockup: React.FC<{width: number; color?: string; style?: React.CSSProperties}> = ({width, color = BRAND.palette.ink, style}) => (
  <div style={{display: "flex", alignItems: "center", justifyContent: "center", gap: width * 0.06, width, color, fontFamily: BRAND.font.display, fontWeight: 600, fontSize: width * 0.26, letterSpacing: "-0.03em", lineHeight: 1, ...style}}>
    <Mark size={width * 0.34} color={color} />
    <span>{BRAND.name}</span>
  </div>
);
