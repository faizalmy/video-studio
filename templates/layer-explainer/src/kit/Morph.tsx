import React from "react";
import {interpolate, useCurrentFrame} from "remotion";
import {PanelLayer} from "./Panel";
import {cell} from "./Pieces";
import {settle} from "./anim";
import {PANEL_PAD, Rect, contentH, inPanel, layer} from "./stage";

const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;

// A layer seen only through `rect` (panel-node px), its content shifted by dx/dy: one cell, one band of rows.
export const Window: React.FC<{name: string; rect: Rect; dx?: number; dy?: number; opacity?: number; blur?: number}> = ({
  name,
  rect,
  dx = 0,
  dy = 0,
  opacity = 1,
  blur = 0,
}) => {
  const [x, y, w, h] = rect;
  if (opacity <= 0) return null;
  return (
    <div style={{position: "absolute", inset: 0, clipPath: `inset(${y}px calc(100% - ${x + w}px) calc(100% - ${y + h}px) ${x}px)`}}>
      <div style={{position: "absolute", inset: 0, translate: `${dx}px ${dy}px`, opacity, filter: blur > 0.05 ? `blur(${blur}px)` : undefined}}>
        <PanelLayer name={name} />
      </div>
    </div>
  );
};

// Cells change one by one instead of the whole table crossfading: in every row the old cell travels `push` px
// and fades while the new one arrives from where the old text sat (a dot or chip growing in at the left pushes
// the label right; a number sliding to its right-aligned place), rows staggered top to bottom. Put the matching
// States swap at `morphEnd(...)`: the overlay holds the new cells over the crossfade, so the swap is invisible.
export const CellMorph: React.FC<{
  from: string;
  to: string;
  columns: string[];
  at: number;
  rows?: number;
  stagger?: number;
  dur?: number;
  push?: number;
}> = ({from, to, columns, at, rows = layer(from).rects!.rows.length, stagger = 2, dur = 16, push = 30}) => {
  const t = useCurrentFrame();
  if (t < at || t >= morphEnd(at, rows, stagger, dur) + 16) return null;
  return (
    <>
      {Array.from({length: rows}, (_, r) => {
        const t0 = at + r * stagger;
        const k = interpolate(t, [t0, t0 + dur], [0, 1], {...clamp, easing: settle});
        return columns.map((c) => {
          const rect = cell(from, c, r);
          return (
            <React.Fragment key={`${c}-${r}`}>
              <div style={{position: "absolute", left: rect[0], top: rect[1], width: rect[2], height: rect[3], background: "#FFFFFF"}} />
              <Window name={from} rect={rect} dx={push * k} opacity={interpolate(k, [0, 0.55], [1, 0], clamp)} />
              <Window name={to} rect={rect} dx={-push * (1 - k)} opacity={interpolate(k, [0.15, 0.6], [0, 1], clamp)} blur={4 * (1 - k)} />
            </React.Fragment>
          );
        });
      })}
    </>
  );
};

export const morphEnd = (at: number, rows: number, stagger = 2, dur = 16) => at + (rows - 1) * stagger + dur;

// A row opens and pushes the rows under it down (no crossfade of the whole table): `closed` and `open` are two
// captures of the same table, `split` (layer px) the y where the new band starts in `open` and `gap` its height.
// k 0..1. The top part crossfades closed -> open (a chevron turns), the rows below ride down by gap * k, and the
// new band is uncovered from its top edge as they move away. Card height: rowPushHeight.
export const RowPush: React.FC<{closed: string; open: string; split: number; gap: number; k: number}> = ({closed, open, split, gap, k}) => {
  const W = layer(closed).size[0] + PANEL_PAD * 2;
  const top: Rect = [0, 0, W, split + PANEL_PAD];
  const bottomH = contentH(closed) - split + PANEL_PAD * 2;
  const band: Rect = inPanel([-PANEL_PAD, split, W, gap * k]);
  return (
    <>
      <Window name={closed} rect={top} opacity={1 - k} />
      <Window name={open} rect={top} opacity={k} />
      <Window name={open} rect={band} opacity={interpolate(k, [0.1, 0.7], [0, 1], clamp)} dy={-gap * (1 - k) * 0.5} />
      <Window name={closed} rect={[0, split + PANEL_PAD + gap * k, W, bottomH]} dy={gap * k} />
    </>
  );
};

export const rowPushHeight = (closed: string, gap: number, k: number) => contentH(closed) + PANEL_PAD * 2 + gap * k;
