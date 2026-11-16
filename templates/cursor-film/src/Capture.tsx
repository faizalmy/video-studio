import React from 'react';
import {Img, staticFile} from 'remotion';
import manifest from './cap.json';
import {INK, LINE, MUTED, PAPER, SANS, WASH} from './timing';

// Interaction captures, one image per step plus the pointer in css px (cap.json, same shape a capture script
// writes: { w, h, dpr, frames: [{ x, y, press }] } per demo). Until you capture your own UI the steps are drawn by
// PlaceholderApp from the pointer path; set CAPTURED to true once public/cap/<slug>/000.jpg... exist.
const CAPTURED = false;
export type Slug = 'demo-a' | 'demo-b' | 'demo-c';
type Frame = {x: number; y: number; press: number};
const M = manifest as Record<Slug, {w: number; h: number; dpr: number; frames: Frame[]}>;

export const CSS_W = 1228;
export const CSS_H = 1180;
export const steps = (slug: Slug) => M[slug].frames.length;

// step index at a local film frame, playing `rate` capture steps per film frame
export const stepAt = (slug: Slug, local: number, rate = 0.5) =>
  Math.max(0, Math.min(steps(slug) - 1, Math.floor(local * rate)));

// pointer at a (fractional) step, interpolated between captured steps, in css px of the capture
export const pointerAt = (slug: Slug, local: number, rate = 0.5) => {
  const f = M[slug].frames;
  const s = Math.max(0, Math.min(f.length - 1, local * rate));
  const i = Math.floor(s);
  const j = Math.min(f.length - 1, i + 1);
  const t = s - i;
  return {x: f[i].x + (f[j].x - f[i].x) * t, y: f[i].y + (f[j].y - f[i].y) * t, press: f[i].press};
};

export const CaptureLayer: React.FC<{slug: Slug; step: number; width: number}> = ({slug, step, width}) =>
  CAPTURED ? (
    <Img src={staticFile(`cap/${slug}/${String(step).padStart(3, '0')}.jpg`)} style={{width, height: (width * CSS_H) / CSS_W, display: 'block'}} />
  ) : (
    <div style={{width, height: (width * CSS_H) / CSS_W, overflow: 'hidden', position: 'relative'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: CSS_W, height: CSS_H, transform: `scale(${width / CSS_W})`, transformOrigin: '0 0'}}>
        <PlaceholderApp slug={slug} step={step} />
      </div>
    </div>
  );

// A neutral grid UI at capture size: a toolbar, then a table; every press so far marks the cell it landed on (a
// selected outline and a changed value), so the pane answers the pointer the way a live block would.
const TOOL_Y = 96;
const GRID = {x: 40, y: 200, cw: 229, rh: 64, cols: 5, rows: 13};
const PlaceholderApp: React.FC<{slug: Slug; step: number}> = ({slug, step}) => {
  const f = M[slug].frames;
  const hits: {c: number; r: number; tool: boolean}[] = [];
  for (let i = 1; i <= step && i < f.length; i++) {
    if (f[i].press && !f[i - 1].press) {
      const c = Math.floor((f[i].x - GRID.x) / GRID.cw);
      const r = Math.floor((f[i].y - GRID.y) / GRID.rh);
      hits.push({c, r, tool: f[i].y < GRID.y});
    }
  }
  const sorted = hits.some((h) => h.tool);
  const last = hits.filter((h) => !h.tool).pop();
  return (
    <div style={{position: 'absolute', inset: 0, background: PAPER, fontFamily: SANS, color: INK}}>
      <div style={{position: 'absolute', left: 40, top: 36, fontSize: 30, fontWeight: 600}}>Overview</div>
      {['Filter', 'Columns', 'Sort'].map((s, i) => (
        <div key={s} style={{position: 'absolute', left: 820 + i * 130, top: TOOL_Y, width: 116, height: 48, boxSizing: 'border-box', border: `1.5px solid ${LINE}`, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, background: s === 'Sort' && sorted ? WASH : PAPER}}>
          {s}{s === 'Sort' && sorted ? ' ↑' : ''}
        </div>
      ))}
      <div style={{position: 'absolute', left: GRID.x, top: GRID.y - GRID.rh, width: GRID.cw * GRID.cols, height: GRID.rh * (GRID.rows + 1), boxSizing: 'border-box', border: `1.5px solid ${LINE}`, borderRadius: 14}} />
      {Array.from({length: GRID.cols}, (_, c) => (
        <div key={c} style={{position: 'absolute', left: GRID.x + c * GRID.cw + 20, top: GRID.y - GRID.rh, height: GRID.rh, display: 'flex', alignItems: 'center', fontSize: 19, color: MUTED}}>Field {c + 1}</div>
      ))}
      {Array.from({length: GRID.rows}, (_, r) => {
        const rr = sorted ? GRID.rows - 1 - r : r;
        return (
          <React.Fragment key={r}>
            <div style={{position: 'absolute', left: GRID.x + 1, top: GRID.y + r * GRID.rh, width: GRID.cw * GRID.cols - 2, height: 1.5, background: LINE}} />
            {Array.from({length: GRID.cols}, (_, c) => {
              const hit = last && last.c === c && last.r === r;
              const v = ((rr * 37 + c * 53) % 90) + 10;
              return (
                <div key={c} style={{position: 'absolute', left: GRID.x + c * GRID.cw, top: GRID.y + r * GRID.rh, width: GRID.cw, height: GRID.rh, boxSizing: 'border-box', padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: c === 0 ? 'flex-start' : 'flex-end', fontSize: 21, fontVariantNumeric: 'tabular-nums', outline: hit ? `2.5px solid ${INK}` : 'none', outlineOffset: -3, borderRadius: 6, background: hit ? WASH : 'transparent'}}>
                  {c === 0 ? `Row ${String(rr + 1).padStart(2, '0')}` : hit ? v + 6 : v}
                </div>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
};
