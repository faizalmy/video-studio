import React from 'react';
import { BRAND } from './brand';

// The placeholder mark, built from BRAND.mark: a faint outer frame, a rounded bar and the lead dot, in a 100 x 100 box.
// Every scene reads its geometry from here, so swapping BRAND.mark re-measures the construction, the looks and the final.
const n = (v: number) => +v.toFixed(3);
// a rounded rectangle as M H V C Z only, so pathNodes can read its points and handles
export const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
  const k = 0.5523 * r;
  return `M${n(x + r)} ${n(y)}H${n(x + w - r)}C${n(x + w - r + k)} ${n(y)} ${n(x + w)} ${n(y + r - k)} ${n(x + w)} ${n(y + r)}`
    + `V${n(y + h - r)}C${n(x + w)} ${n(y + h - r + k)} ${n(x + w - r + k)} ${n(y + h)} ${n(x + w - r)} ${n(y + h)}`
    + `H${n(x + r)}C${n(x + r - k)} ${n(y + h)} ${n(x)} ${n(y + h - r + k)} ${n(x)} ${n(y + h - r)}`
    + `V${n(y + r)}C${n(x)} ${n(y + r - k)} ${n(x + r - k)} ${n(y)} ${n(x + r)} ${n(y)}Z`;
};
const F = BRAND.mark.frame, BAR = BRAND.mark.bar;
export const DOT = BRAND.mark.dot;
export const VB = '0 0 100 100';
export const MARK_C = 50; // the mark's centre, in its own units
// the frame as one even-odd shape: outer rounded square minus the inner one
export const RING_D = roundRect(0, 0, 100, 100, F.r) + roundRect(F.t, F.t, 100 - 2 * F.t, 100 - 2 * F.t, F.r - F.t);
export const BAR_D = roundRect(BAR.x, BAR.y, BAR.w, BAR.h, BAR.r);
// the bar's centre line, same geometry as BAR_D, for drawing it as a stroke with round caps
export const BAR_CX = BAR.x + BAR.w / 2, BAR_TOP = BAR.y + BAR.r, BAR_BOT = BAR.y + BAR.h - BAR.r;
export const BAR_LINE = `M${BAR_CX} ${BAR_TOP}V${BAR_BOT}`;
export const BAR_STROKE = BAR.w;
// the frame's centre line as one closed stroke, starting at the top centre (the final scene draws it from there)
const ci = F.t / 2, cr = F.r - F.t / 2, ce = 100 - ci;
export const FRAME_LINE = `M50 ${ci}H${n(100 - F.r)}A${n(cr)} ${n(cr)} 0 0 1 ${ce} ${n(F.r)}V${n(100 - F.r)}A${n(cr)} ${n(cr)} 0 0 1 ${n(100 - F.r)} ${ce}`
  + `H${n(F.r)}A${n(cr)} ${n(cr)} 0 0 1 ${ci} ${n(100 - F.r)}V${n(F.r)}A${n(cr)} ${n(cr)} 0 0 1 ${n(F.r)} ${ci}Z`;
export const LETTERS = BRAND.wordmark.letters.map((l) => l.d);
export const LETTER_X = BRAND.wordmark.letters.map((l) => (l.x0 + l.x1) / 2);
export const WORD_W = BRAND.wordmark.letters[BRAND.wordmark.letters.length - 1].x1; // lockup width in mark units
export const CAP_TOP = BRAND.wordmark.top, BASE = BRAND.wordmark.base;

// a point on the bar's centre line, t in 0..1, top to bottom: the dot follows it as the bar draws
export const barPoint = (t: number): [number, number] => [BAR_CX, BAR_TOP + (BAR_BOT - BAR_TOP) * Math.max(0, Math.min(1, t))];

export type Part = 'frame' | 'bar' | 'dot';
// The flat mark: frame at 0.2 opacity, bar, dot. parts picks which pieces show.
export const Mark: React.FC<{ size: number; ink: string; parts?: Part[]; ringOpacity?: number; style?: React.CSSProperties }> = ({ size, ink, parts = ['frame', 'bar', 'dot'], ringOpacity = 0.2, style }) => (
  <svg width={size} height={size} viewBox={VB} style={{ display: 'block', overflow: 'visible', ...style }}>
    {parts.includes('frame') && <path d={RING_D} fill={ink} fillRule="evenodd" opacity={ringOpacity} />}
    {parts.includes('bar') && <path d={BAR_D} fill={ink} />}
    {parts.includes('dot') && <circle {...DOT} fill={ink} />}
  </svg>
);
