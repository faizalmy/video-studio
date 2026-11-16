import React from "react";
import {BRAND} from "../brand";
import {PANEL_PAD, Rect} from "./stage";

// Callouts (pink by default, BRAND.palette.callout): a bar beside a column, a dashed bracket around a control.
// Drawn in panel-node px so they ride with the camera. `progress` 0..1 grows them in.
export const PINK = BRAND.palette.callout;

export const SideBar: React.FC<{rect: Rect; progress: number; side?: "left" | "right"}> = ({rect, progress, side = "left"}) => {
  if (progress <= 0) return null;
  const [x, y, , h] = rect;
  const [rx, , rw] = rect;
  const width = 14;
  // Centred on the column's own divider line, so it continues the header's vertical rule.
  const left = (side === "left" ? x : rx + rw) - width / 2;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top: y,
        width,
        height: h,
        borderRadius: width,
        background: PINK,
        // Grows from the top with stable round caps (clip, not scaleY).
        clipPath: `inset(0 0 ${(1 - progress) * 100}% 0 round ${width}px)`,
      }}
    />
  );
};

export const Bracket: React.FC<{rect: Rect; progress: number; pad?: number}> = ({rect, progress, pad = 18}) => {
  if (progress <= 0) return null;
  const [x, y, w, h] = rect;
  return (
    <div
      style={{
        position: "absolute",
        left: x - pad,
        top: y - pad,
        width: w + pad * 2,
        height: h + pad * 2,
        borderRadius: 26,
        border: `8px dashed ${PINK}`,
        opacity: progress,
        // Pops: a little under size, a hair over, then settles.
        scale: String(1 + 0.06 * Math.sin(progress * Math.PI) - 0.06 * (1 - progress)),
      }}
    />
  );
};

// The column mark: a pale pink band down a column with a dashed rail on each side, drawn on from the
// top (clip, so the round caps never change), fading as a whole on the way out.
export const Band: React.FC<{rect: Rect; draw: number; opacity?: number; pad?: number}> = ({rect, draw, opacity = 1, pad = 10}) => {
  if (draw <= 0 || opacity <= 0) return null;
  const [x, y, w, h] = rect;
  const rail: React.CSSProperties = {position: "absolute", top: 0, bottom: 0, width: 0, borderLeft: `7px dashed ${PINK}`};
  return (
    <div
      style={{
        position: "absolute",
        left: x - pad,
        top: y - pad,
        width: w + pad * 2,
        height: h + pad * 2,
        opacity,
        clipPath: `inset(0 -8px ${(1 - draw) * 100}% -8px)`,
      }}
    >
      <div style={{position: "absolute", inset: 0, borderRadius: 18, background: `${PINK}1f`}} />
      <div style={{...rail, left: -3}} />
      <div style={{...rail, right: -4}} />
    </div>
  );
};

// A soft pink wash over a column's cells, fading in and out with `progress`.
export const Wash: React.FC<{rect: Rect; progress: number}> = ({rect, progress}) => {
  if (progress <= 0) return null;
  const [x, y, w, h] = rect;
  return (
    <div style={{position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 14, background: `${PINK}24`, opacity: progress}} />
  );
};

export {PANEL_PAD};
