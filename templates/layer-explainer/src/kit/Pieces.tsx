import React from "react";
import {Easing, interpolate, useCurrentFrame} from "remotion";
import {LayerArt} from "./Panel";
import {PANEL_PAD, Rect, inPanel, layer} from "./stage";

const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);

// A cut-out (popover, menu, control) that opens in place: a small rise and settle, like the real popup.
// `from`/`to` in frames; placed where it was captured unless `at` (panel-node px) moves it; `scale` enlarges it
// around its top-left so a lifted menu reads at a distance.
export const Pop: React.FC<{
  name: string;
  from: number;
  to?: number;
  at?: [number, number];
  scale?: number;
  backing?: number; // inset (px) of a white rounded backing: for transparent controls that replace one in place
  still?: boolean; // swap in place, no rise
}> = ({name, from, to = Infinity, at, scale = 1, backing, still}) => {
  const t = useCurrentFrame();
  if (t < from || t >= to) return null;
  const l = layer(name);
  const [x, y] = at ?? [l.atInPanel![0] + PANEL_PAD, l.atInPanel![1] + PANEL_PAD];
  const rise = still ? 0 : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: l.size[0],
        height: l.size[1],
        transformOrigin: "0 0",
        opacity: interpolate(t, [from, from + 6, to - 6, to], [0, 1, 1, 0], clamp),
        // Blurs in and out with the fade (the reference's popovers sharpen as they land).
        filter: still ? undefined : `blur(${interpolate(t, [from, from + 9, to - 6, to], [7, 0, 0, 5], clamp)}px)`,
        scale: interpolate(t, [from, from + 10], [scale * (1 - 0.04 * rise), scale], {...clamp, easing: out}),
        translate: `0px ${interpolate(t, [from, from + 10], [-14 * rise, 0], {...clamp, easing: out})}px`,
      }}
    >
      {backing !== undefined ? <div style={{position: "absolute", inset: backing, borderRadius: 30, background: "#FFFFFF"}} /> : null}
      <LayerArt name={name} />
    </div>
  );
};

// The system arrow, moving between points (panel-node px) with eased glides; `clicks` dip it on press.
export const Cursor: React.FC<{keys: [number, number, number][]; clicks?: number[]; from?: number; to?: number}> = ({
  keys,
  clicks = [],
  from = 0,
  to = Infinity,
}) => {
  const t = useCurrentFrame();
  if (t < from || t >= to) return null;
  const at = keys.map((k) => k[0]);
  const ease = Easing.bezier(0.45, 0, 0.2, 1);
  const x = keys.length > 1 ? interpolate(t, at, keys.map((k) => k[1]), {...clamp, easing: ease}) : keys[0][1];
  const y = keys.length > 1 ? interpolate(t, at, keys.map((k) => k[2]), {...clamp, easing: ease}) : keys[0][2];
  const press = clicks.reduce((m, c) => Math.max(m, interpolate(t, [c - 3, c, c + 5], [0, 1, 0], clamp)), 0);
  // A soft ring grows out of the tip on each click and fades: dark grey, tonal, no glow.
  const pulses = clicks
    .map((c) => (t - c) / 16)
    .filter((k) => k >= 0 && k <= 1)
    .map((k, i) => {
      const r = 14 + k * 46;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x - r,
            top: y - r,
            width: r * 2,
            height: r * 2,
            borderRadius: "50%",
            border: `${6 - k * 4}px solid rgba(40,40,40,${0.45 * (1 - k)})`,
          }}
        />
      );
    });
  // Drawn arrow (black, white rim), tip at (left, top). The old cursor.png was a screen crop with table lines in it.
  return (
    <>
    {pulses}
    <svg
      width={54}
      height={78}
      viewBox="0 0 26 37.5"
      style={{
        position: "absolute",
        left: x - 4,
        top: y - 4,
        overflow: "visible",
        scale: String(1 - press * 0.12),
        transformOrigin: "4px 4px",
        opacity: interpolate(t, [from, from + 6, to - 6, to], [0, 1, 1, 0], clamp),
      }}
    >
      <path
        d="M2 2 L2 29.5 L8.6 23.4 L12.9 33.4 L17.6 31.4 L13.4 21.6 L22.4 21.6 Z"
        fill="#000"
        stroke="#FFF"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </svg>
    </>
  );
};

// Centre of a rect, where a cursor tip should land.
export const centre = ([x, y, w, h]: Rect): [number, number] => [x + w / 2, y + h / 2];

// One cell: a column of `state` crossed with a row.
export const cell = (state: string, column: string, row: number): Rect => {
  const r = layer(state).rects!;
  const [cx, , cw] = r.columns[column].cells;
  const [, ry, , rh] = r.rows[row];
  return inPanel([cx, ry, cw, rh]);
};

export const rowRect = (state: string, row: number) => inPanel(layer(state).rects!.rows[row]);
export const part = (state: string, key: "toolbar" | "search" | "statusFilter" | "addNew" | "headerRow" | "footer") =>
  inPanel(layer(state).rects![key] as Rect);
export const rowAction = (state: string, row: number) => inPanel(layer(state).rects!.rowActions[row]);

// A control lifted toward the camera in place: scales by `k` (0..1 -> 1..1+grow) about `origin` (keep it on the
// side away from its neighbours so the grown control never covers them), with a tight shadow that follows its
// shape. `backing`: a white rounded fill inside its 8 css px capture margin, for controls that are transparent and
// would show the original underneath. Pass it to Panel's `above`.
export const Lift: React.FC<{name: string; k: number; grow?: number; origin?: string; backing?: boolean}> = ({
  name,
  k,
  grow = 0.22,
  origin = "50% 50%",
  backing,
}) => {
  if (k <= 0) return null;
  const l = layer(name);
  const [x, y] = l.atInPanel!;
  return (
    <div
      style={{
        position: "absolute",
        left: x + PANEL_PAD,
        top: y + PANEL_PAD,
        width: l.size[0],
        height: l.size[1],
        transformOrigin: origin,
        scale: String(1 + grow * k),
        translate: `0px ${-12 * k}px`,
        filter: `drop-shadow(0px ${10 * k}px ${12 * k}px rgba(30,30,30,${0.22 * k}))`,
      }}
    >
      {backing ? <div style={{position: "absolute", inset: 24, borderRadius: 30, background: "#FFFFFF"}} /> : null}
      <LayerArt name={name} />
    </div>
  );
};
