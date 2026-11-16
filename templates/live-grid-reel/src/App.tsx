import React from "react";
import {interpolate, Easing} from "remotion";
import {BRAND} from "./brand";
import {Mark} from "./Mark";

/*
 * Placeholder product UI, drawn in React, standing in for a live screen take.
 * It is laid out at 1440x860 CSS px and drawn at any pixel width, so the take crops (written in take pixels,
 * 4320x2580 = 1440x860 at 3x) still land on the same regions. Replace <App> with your own capture
 * (an OffthreadVideo of your take at the same size) and keep the crop numbers measured off it.
 * `t` is take time in seconds; the UI state follows the synthetic EVENTS below.
 */

export const TAKE = {w: 4320, h: 2580};
const CSS = {w: 1440, h: 860};

// Synthetic clicks in take seconds. Each opens or changes one layer the Reel crops onto.
export const EVENTS: {t: number; kind: "click" | "hover"}[] = [
  {t: 7.4, kind: "hover"},
  {t: 12.2, kind: "click"}, // open the filter popover
  {t: 13.4, kind: "click"}, // add a rule
  {t: 14.8, kind: "click"}, // add a rule
  {t: 16.2, kind: "click"}, // apply
  {t: 22.4, kind: "click"}, // open the owner menu
  {t: 23.8, kind: "click"}, // pick an owner
  {t: 25.8, kind: "click"}, // open the detail sheet
  {t: 31.6, kind: "click"}, // open the dialog
  {t: 33.6, kind: "click"}, // confirm
];
// layer opens (a soft swish in the Reel)
export const LAYERS = [12.2, 22.4, 25.8, 31.6];

const c = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
const ease = Easing.out(Easing.cubic);
const P = BRAND.palette;
const bar = (w: number, h = 9, col = "#d9dcd7"): React.CSSProperties => ({width: w, height: h, borderRadius: h / 2, background: col});
const label: React.CSSProperties = {fontFamily: BRAND.font.body, fontSize: 13, color: P.ink, letterSpacing: "-0.01em"};
const abs = (l: number, t: number, w: number, h: number): React.CSSProperties => ({position: "absolute", left: l, top: t, width: w, height: h, boxSizing: "border-box"});

const COLS = [{x: 300, w: 200}, {x: 520, w: 150}, {x: 690, w: 170}, {x: 880, w: 160}, {x: 1060, w: 160}, {x: 1240, w: 140}];
const ROW_H = 52;
// stable widths per cell, hashed by index (no randomness)
const cw = (r: number, k: number) => 50 + ((r * 37 + k * 53) % 70);

const Ui: React.FC<{t: number}> = ({t}) => {
  const filterOpen = t >= 12.2 && t < 17;
  const rules = 1 + (t >= 13.4 ? 1 : 0) + (t >= 14.8 ? 1 : 0);
  const filtered = t >= 16.2;
  const rows = filtered ? 7 : 12;
  const hover = Math.floor(t * 0.9) % rows;
  const ownerOpen = t >= 22.4 && t < 23.8;
  const picked = t >= 23.8;
  const sheet = interpolate(t, [25.8, 26.3, 30.4, 30.8], [0, 1, 1, 0], {...c, easing: ease});
  const dialog = interpolate(t, [31.6, 31.9, 34.4, 34.7], [0, 1, 1, 0], {...c, easing: ease});
  const selected = t >= 31.0 && t < 34.7;
  const pop = (at: number) => interpolate(t, [at, at + 0.25], [0.96, 1], {...c, easing: ease});
  return (
    <div style={{...abs(0, 0, CSS.w, CSS.h), background: P.surface, overflow: "hidden"}}>
      {/* sidebar */}
      <div style={{...abs(0, 0, 230, CSS.h), background: "#f7f8f6", borderRight: `1px solid ${P.line}`, padding: "22px 20px"}}>
        <div style={{display: "flex", alignItems: "center", gap: 10, marginBottom: 30}}>
          <Mark size={26} />
          <span style={{...label, fontWeight: 600, fontSize: 15}}>{BRAND.name}</span>
        </div>
        {["Overview", "Rows", "Search", "Reports", "Settings"].map((n, i) => (
          <div key={n} style={{...label, padding: "9px 12px", borderRadius: 8, marginBottom: 4, background: i === 1 ? "#eceee9" : "transparent", fontWeight: i === 1 ? 600 : 400, color: i === 1 ? P.ink : P.muted}}>{n}</div>
        ))}
      </div>
      {/* header */}
      <div style={{...abs(230, 0, CSS.w - 230, 64), borderBottom: `1px solid ${P.line}`, display: "flex", alignItems: "center", padding: "0 28px", gap: 16}}>
        <span style={{...label, fontSize: 18, fontWeight: 600}}>Overview</span>
        <div style={{marginLeft: "auto", width: 260, height: 34, borderRadius: 9, border: `1px solid ${P.line}`, display: "flex", alignItems: "center", padding: "0 12px", ...label, color: P.muted}}>Search</div>
        <div style={{width: 30, height: 30, borderRadius: 15, background: "#dfe2dc"}} />
      </div>
      {/* toolbar */}
      <div style={{...abs(258, 82, 1150, 44), display: "flex", alignItems: "center", gap: 10}}>
        <span style={{...label, fontSize: 16, fontWeight: 600, marginRight: 14}}>Rows</span>
        <div style={{...label, height: 32, padding: "0 14px", borderRadius: 8, border: `1px solid ${P.line}`, display: "flex", alignItems: "center", background: filterOpen ? "#eceee9" : P.surface}}>Filter{filtered ? " · 3" : ""}</div>
        <div style={{...label, height: 32, padding: "0 14px", borderRadius: 8, border: `1px solid ${P.line}`, display: "flex", alignItems: "center"}}>Sort</div>
        <div style={{...label, height: 32, padding: "0 14px", borderRadius: 8, border: `1px solid ${P.line}`, display: "flex", alignItems: "center"}}>View</div>
        <div style={{...label, marginLeft: "auto", height: 32, padding: "0 16px", borderRadius: 8, background: P.ink, color: P.surface, display: "flex", alignItems: "center"}}>New row</div>
      </div>
      {/* table */}
      <div style={{...abs(258, 140, 1150, 44), borderBottom: `1px solid ${P.line}`}}>
        {COLS.map((col, k) => (
          <div key={k} style={{position: "absolute", left: col.x - 258 + (k === 0 ? 40 : 0), top: 17, ...bar(54 + k * 6, 8, "#c4c8c1")}} />
        ))}
      </div>
      {Array.from({length: rows}).map((_, r) => {
        const y = 184 + r * ROW_H;
        const isHover = r === hover && !filterOpen && sheet === 0 && dialog === 0;
        return (
          <div key={r} style={{...abs(258, y, 1150, ROW_H), borderBottom: `1px solid ${P.line}`, background: selected && r < 4 ? "#eef0ec" : isHover ? "#f6f7f5" : "transparent"}}>
            <div style={{position: "absolute", left: 12, top: 18, width: 16, height: 16, borderRadius: 4, border: `1.5px solid ${selected && r < 4 ? P.ink : "#c4c8c1"}`, background: selected && r < 4 ? P.ink : "transparent"}} />
            {COLS.map((col, k) =>
              k === 4 ? (
                <div key={k} style={{position: "absolute", left: col.x - 258, top: 13, display: "flex", alignItems: "center", gap: 8}}>
                  <div style={{width: 26, height: 26, borderRadius: 13, background: picked && r === 2 ? P.ink : "#d6d9d3"}} />
                  <div style={bar(cw(r, k) - 10)} />
                </div>
              ) : k === 2 ? (
                <div key={k} style={{position: "absolute", left: col.x - 258, top: 15, height: 22, padding: "0 10px", borderRadius: 6, background: r % 3 === 0 ? "#e3e7e1" : "#eef0ec", display: "flex", alignItems: "center"}}>
                  <div style={bar(40 + (r % 3) * 12, 7, "#a9afa6")} />
                </div>
              ) : (
                <div key={k} style={{position: "absolute", left: col.x - 258 + (k === 0 ? 40 : 0), top: 22, ...bar(k === 0 ? cw(r, k) + 60 : cw(r, k), 9, k === 0 ? "#b9bdb6" : "#d9dcd7")}} />
              ),
            )}
          </div>
        );
      })}
      {/* filter popover */}
      {filterOpen ? (
        <div style={{...abs(470, 132, 340, 70 + rules * 56 + 60), background: P.surface, borderRadius: 12, border: `1px solid ${P.line}`, boxShadow: "0 2px 6px rgba(18,19,17,0.08)", padding: 18, transform: `scale(${pop(12.2)})`, transformOrigin: "0 0"}}>
          <div style={{...label, fontWeight: 600, marginBottom: 16}}>Filter</div>
          {Array.from({length: rules}).map((_, i) => (
            <div key={i} style={{display: "flex", gap: 8, marginBottom: 12, transform: `scale(${pop([12.2, 13.4, 14.8][i])})`, transformOrigin: "0 50%"}}>
              {[110, 60, 110].map((w, k) => (
                <div key={k} style={{width: w, height: 36, borderRadius: 8, border: `1px solid ${P.line}`, display: "flex", alignItems: "center", padding: "0 10px", boxSizing: "border-box"}}>
                  <div style={bar(w - 40 - k * 6, 7, k === 1 ? "#a9afa6" : "#c4c8c1")} />
                </div>
              ))}
            </div>
          ))}
          <div style={{display: "flex", gap: 10, marginTop: 8}}>
            <div style={{...label, color: P.muted, height: 32, display: "flex", alignItems: "center"}}>Add rule</div>
            <div style={{...label, marginLeft: "auto", height: 32, padding: "0 14px", borderRadius: 8, background: t >= 16.2 ? "#3a3d39" : P.ink, color: P.surface, display: "flex", alignItems: "center"}}>Apply</div>
          </div>
        </div>
      ) : null}
      {/* owner menu */}
      {ownerOpen ? (
        <div style={{...abs(1040, 300, 240, 220), background: P.surface, borderRadius: 12, border: `1px solid ${P.line}`, boxShadow: "0 2px 6px rgba(18,19,17,0.08)", padding: 10, transform: `scale(${pop(22.4)})`, transformOrigin: "0 0"}}>
          <div style={{...label, color: P.muted, padding: "6px 10px"}}>Assign</div>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 8, background: i === Math.min(3, Math.floor((t - 22.4) * 3)) ? "#eff1ed" : "transparent"}}>
              <div style={{width: 24, height: 24, borderRadius: 12, background: ["#c9cdc6", "#b5bab2", "#d6d9d3", "#a9afa6"][i]}} />
              <div style={bar(70 + i * 14)} />
            </div>
          ))}
        </div>
      ) : null}
      {/* detail sheet */}
      {sheet > 0 ? (
        <div style={{...abs(CSS.w - 520 * sheet, 0, 520, CSS.h), background: P.surface, borderLeft: `1px solid ${P.line}`, boxShadow: "-2px 0 6px rgba(18,19,17,0.06)", padding: 30}}>
          <div style={{...label, fontSize: 18, fontWeight: 600, marginBottom: 24}}>Details</div>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{display: "flex", alignItems: "center", marginBottom: 22}}>
              <div style={{width: 130, ...bar(60 + (i % 3) * 14, 8, "#c4c8c1")}} />
              <div style={{marginLeft: 130 - (60 + (i % 3) * 14), ...bar(120 + ((i * 41) % 110))}} />
            </div>
          ))}
          <div style={{height: 150, borderRadius: 10, background: "#f4f5f3", border: `1px solid ${P.line}`, marginTop: 10, padding: 18, display: "flex", alignItems: "flex-end", gap: 12}}>
            {[46, 80, 62, 104, 72, 90, 58].map((h, i) => (
              <div key={i} style={{flex: 1, height: h * interpolate(t, [26.2 + i * 0.08, 26.8 + i * 0.08], [0.2, 1], {...c, easing: ease}), borderRadius: 4, background: i === 3 ? "#8c938a" : "#cdd1ca"}} />
            ))}
          </div>
        </div>
      ) : null}
      {/* dialog */}
      {dialog > 0 ? (
        <>
          <div style={{...abs(0, 0, CSS.w, CSS.h), background: `rgba(18,19,17,${0.18 * dialog})`}} />
          <div style={{...abs(470, 240, 500, 290), background: P.surface, borderRadius: 14, border: `1px solid ${P.line}`, padding: 26, transform: `scale(${0.96 + 0.04 * dialog})`}}>
            <div style={{...label, fontSize: 17, fontWeight: 600, marginBottom: 10}}>Move rows</div>
            <div style={{...bar(300, 8), marginBottom: 26}} />
            <div style={{height: 40, borderRadius: 9, border: `1px solid ${P.line}`, display: "flex", alignItems: "center", padding: "0 12px", marginBottom: 14}}>
              <div style={{width: 24, height: 24, borderRadius: 12, background: "#b5bab2", marginRight: 10}} />
              <div style={bar(140)} />
            </div>
            <div style={{display: "flex", gap: 10, marginTop: 40, justifyContent: "flex-end"}}>
              <div style={{...label, height: 34, padding: "0 16px", borderRadius: 8, border: `1px solid ${P.line}`, display: "flex", alignItems: "center"}}>Cancel</div>
              <div style={{...label, height: 34, padding: "0 16px", borderRadius: 8, background: t >= 33.6 ? "#3a3d39" : P.ink, color: P.surface, display: "flex", alignItems: "center"}}>Confirm</div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
};

// The placeholder take at `width` px (the full take is TAKE.w); a crop style positions this box.
export const App: React.FC<{t: number; width?: number; style?: React.CSSProperties}> = ({t, width = TAKE.w, style}) => {
  const s = width / CSS.w;
  return (
    <div style={{width, height: CSS.h * s, overflow: "hidden", ...style}}>
      <div style={{width: CSS.w, height: CSS.h, transform: `scale(${s})`, transformOrigin: "0 0"}}>
        <Ui t={t} />
      </div>
    </div>
  );
};

// Dark thumbnail tiles for the drifting wall: four layouts, picked by index.
export const Thumb: React.FC<{i: number; w: number; h: number}> = ({i, w, h}) => {
  const v = i % 4;
  const g = (a: number) => `rgba(255,255,255,${a})`;
  const b = (bw: number, a = 0.14, bh = 12): React.CSSProperties => ({width: bw, height: bh, borderRadius: bh / 2, background: g(a)});
  return (
    <div style={{width: w, height: h, background: "#191a19", position: "relative", overflow: "hidden", padding: 34, boxSizing: "border-box"}}>
      <div style={{display: "flex", gap: 14, marginBottom: 30, alignItems: "center"}}>
        <div style={{width: 26, height: 26, borderRadius: 13, background: g(0.22)}} />
        <div style={b(130 + (i * 23) % 80, 0.22)} />
        <div style={{marginLeft: "auto", ...b(90, 0.1, 30)}} />
      </div>
      {v === 0 ? (
        <div style={{display: "flex", alignItems: "flex-end", gap: 16, height: h - 150}}>
          {Array.from({length: 9}).map((_, k) => (
            <div key={k} style={{flex: 1, height: `${30 + ((k * 29 + i * 17) % 65)}%`, borderRadius: 6, background: g(k === (i % 9) ? 0.4 : 0.13)}} />
          ))}
        </div>
      ) : v === 1 ? (
        Array.from({length: 6}).map((_, k) => (
          <div key={k} style={{display: "flex", gap: 22, padding: "16px 0", borderBottom: `1px solid ${g(0.07)}`}}>
            <div style={b(160 + ((k * 31 + i * 7) % 90), 0.18)} />
            <div style={b(90, 0.1)} />
            <div style={{marginLeft: "auto", ...b(70 + ((k * 13) % 40), 0.1)}} />
          </div>
        ))
      ) : v === 2 ? (
        <div style={{display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18}}>
          {Array.from({length: 6}).map((_, k) => (
            <div key={k} style={{height: 140, borderRadius: 12, background: g(0.06), padding: 18, boxSizing: "border-box"}}>
              <div style={b(60, 0.14, 10)} />
              <div style={{...b(100 + ((k * 19) % 50), 0.26, 22), marginTop: 22}} />
            </div>
          ))}
        </div>
      ) : (
        <div style={{display: "flex", flexDirection: "column", gap: 18, width: "62%"}}>
          {Array.from({length: 4}).map((_, k) => (
            <div key={k}>
              <div style={{...b(80 + k * 10, 0.16, 10), marginBottom: 10}} />
              <div style={{height: 44, borderRadius: 10, border: `1.5px solid ${g(0.1)}`}} />
            </div>
          ))}
          <div style={{...b(150, 0.3, 44), borderRadius: 10}} />
        </div>
      )}
    </div>
  );
};
