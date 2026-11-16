import React from "react";
import type {LayerInfo, Rect} from "./kit/stage";
import {BRAND} from "./brand";

// Neutral stand-in layers for the stage registry: one generic table in four teaching states plus one cut-out menu,
// drawn in React at layer px (1152x468 css px at 3x = 3456x1404). Every state keeps the same row height and column
// rects, so cells can morph one by one between states. Replace them with captures of your own UI: TEMPLATE.md.
const S = 3;
const W = 1152;
const ROW_H = 52;
const HEAD_Y = 64;
const HEAD_H = 44;
const ROWS = 6;
const FOOT_Y = HEAD_Y + HEAD_H + ROWS * ROW_H; // 420
const H = FOOT_Y + 48; // 468
const COLS: Record<string, [number, number]> = {User: [0, 360], Status: [360, 240], Location: [600, 272], Balance: [872, 232]};
const rowY = (r: number) => HEAD_Y + HEAD_H + r * ROW_H;
const STATUS = ["Active", "Paused", "Active", "Blocked", "Active", "Paused"];
const AMOUNT = ["1,240.00", "86.50", "12,904.10", "430.00", "3,318.75", "702.20"];
const TOTAL = "18,681.55";
const px = ([x, y, w, h]: Rect): Rect => [x * S, y * S, w * S, h * S];

const INK = BRAND.palette.ink;
const MUTED = BRAND.palette.muted;
const LINE = BRAND.palette.line;
const TONE: Record<string, string> = {Active: "#5f6b5f", Paused: "#8a8170", Blocked: "#8a5a55"}; // tonal, desaturated

const Chip: React.FC<{s: string}> = ({s}) => (
  <span style={{display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14, color: INK}}>
    <span style={{width: 8, height: 8, borderRadius: 4, background: TONE[s]}} />
    {s}
  </span>
);

// state 0 plain, 1 status chips, 2 balance right-aligned with a footer total, 3 filtered to one status
const Table: React.FC<{state: number}> = ({state}) => {
  const cell = (c: string, r: number, child: React.ReactNode, right = false) => (
    <div
      style={{
        position: "absolute",
        left: COLS[c][0],
        top: rowY(r),
        width: COLS[c][1],
        height: ROW_H,
        boxSizing: "border-box",
        padding: "0 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: right ? "flex-end" : "flex-start",
        fontSize: 14,
        color: INK,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {child}
    </div>
  );
  return (
    <div style={{position: "absolute", left: 0, top: 0, width: W, height: H, transform: `scale(${S})`, transformOrigin: "0 0", fontFamily: BRAND.font.sans}}>
      {/* toolbar */}
      <div style={{position: "absolute", left: 0, top: 0, width: 280, height: 40, boxSizing: "border-box", border: `1px solid ${LINE}`, borderRadius: 10, padding: "0 14px", display: "flex", alignItems: "center", fontSize: 14, color: MUTED, background: "#fff"}}>Search</div>
      <div style={{position: "absolute", left: 292, top: 0, width: 120, height: 40, boxSizing: "border-box", border: `1px solid ${LINE}`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 14, color: INK, background: "#fff"}}>
        Status{state === 3 && <span style={{color: MUTED}}>· 1</span>}
      </div>
      <div style={{position: "absolute", left: W - 120, top: 0, width: 120, height: 40, borderRadius: 10, background: INK, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14}}>Add new</div>
      {/* table */}
      <div style={{position: "absolute", left: 0, top: HEAD_Y, width: W, height: H - HEAD_Y, boxSizing: "border-box", border: `1px solid ${LINE}`, borderRadius: 12}} />
      {Object.keys(COLS).map((c) => (
        <div key={c} style={{position: "absolute", left: COLS[c][0], top: HEAD_Y, width: COLS[c][1], height: HEAD_H, padding: "0 16px", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: c === "Balance" && state >= 2 ? "flex-end" : "flex-start", fontSize: 13, color: MUTED}}>
          {c}
        </div>
      ))}
      {Array.from({length: ROWS}, (_, r) => {
        const out = state === 3 && STATUS[r] !== "Blocked";
        return (
          <div key={r} style={{opacity: out ? 0.28 : 1}}>
            <div style={{position: "absolute", left: 1, top: rowY(r), width: W - 2, height: 1, background: LINE}} />
            {cell("User", r, <>Member {String(r + 1).padStart(2, "0")}</>)}
            {cell("Status", r, state === 0 ? STATUS[r] : <Chip s={STATUS[r]} />)}
            {cell("Location", r, <>Region {(r % 3) + 1}</>)}
            {cell("Balance", r, AMOUNT[r], state >= 2)}
            <div style={{position: "absolute", left: 1104, top: rowY(r), width: 48, height: ROW_H, display: "flex", alignItems: "center", justifyContent: "center", gap: 3}}>
              {[0, 1, 2].map((i) => <span key={i} style={{width: 4, height: 4, borderRadius: 2, background: MUTED}} />)}
            </div>
          </div>
        );
      })}
      <div style={{position: "absolute", left: 1, top: FOOT_Y, width: W - 2, height: 1, background: LINE}} />
      <div style={{position: "absolute", left: 16, top: FOOT_Y, height: 48, display: "flex", alignItems: "center", fontSize: 13, color: MUTED}}>6 rows</div>
      {state >= 2 && (
        <div style={{position: "absolute", left: 992, top: FOOT_Y + 14, width: 96, height: 20, display: "flex", alignItems: "center", justifyContent: "flex-end", fontSize: 14, fontWeight: 600, color: INK, fontVariantNumeric: "tabular-nums"}}>{TOTAL}</div>
      )}
    </div>
  );
};

// the status filter's menu, a cut-out captured on its own (transparent around it)
const MENU: Rect = [292, 48, 220, 160];
const Menu: React.FC = () => (
  <div style={{position: "absolute", left: 0, top: 0, width: MENU[2], height: MENU[3], transform: `scale(${S})`, transformOrigin: "0 0", boxSizing: "border-box", padding: 8, border: `1px solid ${LINE}`, borderRadius: 12, background: "#fff", fontFamily: BRAND.font.sans, boxShadow: "0 2px 6px rgba(0,0,0,0.08)"}}>
    {["Active", "Paused", "Blocked", "Archived"].map((s) => (
      <div key={s} style={{height: 36, display: "flex", alignItems: "center", gap: 10, padding: "0 8px", fontSize: 14, color: INK}}>
        <span style={{width: 14, height: 14, boxSizing: "border-box", borderRadius: 4, border: `1px solid ${LINE}`}} />
        {s}
      </div>
    ))}
  </div>
);

const columns = Object.fromEntries(
  Object.entries(COLS).map(([k, [x, w]]) => [k, {header: px([x, HEAD_Y, w, HEAD_H]), cells: px([x, rowY(0), w, ROWS * ROW_H]), all: px([x, HEAD_Y, w, HEAD_H + ROWS * ROW_H])}]),
);
const rects: LayerInfo["rects"] = {
  panel: px([0, 0, W, H]),
  toolbar: px([0, 0, W, 40]),
  search: px([0, 0, 280, 40]),
  statusFilter: px([292, 0, 120, 40]),
  addNew: px([W - 120, 0, 120, 40]),
  headerRow: px([0, HEAD_Y, W, HEAD_H]),
  footer: px([0, FOOT_Y, W, 48]),
  rows: Array.from({length: ROWS}, (_, r) => px([0, rowY(r), W, ROW_H])),
  rowActions: Array.from({length: ROWS}, (_, r) => px([1104, rowY(r), 48, ROW_H])),
  columns,
};
// the footer total's own text box (a bracket goes on the text, never on the whole column)
export const TOTAL_TEXT: Rect = px([992, FOOT_Y + 14, 96, 20]);

const panel = (state: number): LayerInfo => ({kind: "panel", size: [W * S, H * S], atInPanel: [0, 0], rects, render: () => <Table state={state} />});

export const PLACEHOLDER_LAYERS: Record<string, LayerInfo> = {
  "panel-state0": panel(0),
  "panel-state1": panel(1),
  "panel-state2": panel(2),
  "panel-state3": panel(3),
  "pop-status": {
    kind: "cutout",
    size: [MENU[2] * S, MENU[3] * S],
    atInPanel: [MENU[0] * S, MENU[1] * S],
    items: [0, 1, 2, 3].map((i) => px([8, 8 + i * 36, MENU[2] - 16, 36])),
    render: () => <Menu />,
  },
};
