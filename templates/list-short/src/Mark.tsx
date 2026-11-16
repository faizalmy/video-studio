import {BRAND} from "./brand";

// Placeholder mark: a dot and a rounded bar, drawn from BRAND.mark. Replace with your real mark.
export const Mark: React.FC<{size: number; color?: string}> = ({size, color = BRAND.palette.ink}) => {
  const {dot, bar} = BRAND.mark;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{flex: "none"}}>
      <circle cx={dot.cx} cy={dot.cy} r={dot.r} fill={color} />
      <rect x={bar.x} y={bar.y} width={bar.w} height={bar.h} rx={bar.r} fill={color} />
    </svg>
  );
};
