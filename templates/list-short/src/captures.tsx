// Placeholder captures. In a real Short each capture is a run of screenshots of the real product, one per pointer
// step, with the pointer position, a press flag and a label per frame (the manifest). Here the same manifest shape
// drives a placeholder UI drawn in React, so the scrub, the cursor and the pointer sounds all work out of the box.
// To use real captures: render an <Img> per frame instead of MOCKS[name], keyed by the frame's file (see TEMPLATE.md).
import {BRAND} from "./brand";

export type Frame = {x: number; y: number; down: boolean; label: string | null; v: number};
export type Manifest = {name: string; clip: {width: number; height: number}; frames: Frame[]};

const W = 800;
const H = 560;
const P = BRAND.palette;

// Small builder: pointer travel, holds, presses. Every frame carries the UI state `v` the mock reads.
const track = () => {
  const fr: Frame[] = [];
  const last = () => fr[fr.length - 1];
  const api = {
    at(x: number, y: number, label: string | null = null, v = 0) {
      fr.push({x, y, down: false, label, v});
      return api;
    },
    move(x: number, y: number, n: number, v?: (k: number) => number, down = false) {
      const a = last();
      for (let i = 1; i <= n; i++) {
        const k = i / n;
        const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        fr.push({x: a.x + (x - a.x) * e, y: a.y + (y - a.y) * e, down, label: null, v: v ? v(k) : a.v});
      }
      return api;
    },
    hold(n: number, label: string | null = null, v?: number, down = false) {
      for (let i = 0; i < n; i++) fr.push({...last(), down, label: i ? null : label, v: v ?? last().v});
      return api;
    },
    frames: fr,
  };
  return api;
};

// Rows: the first row is dragged two slots down. v = the dragged row's slot (0 to 2).
const ROW_Y = (i: number) => 110 + i * 84;
const rows = track().at(620, 470, "start").move(70, 146, 8).hold(2).hold(1, "press", 0, true)
  .move(70, 146 + 168, 12, (k) => 2 * k, true).hold(1, "drop", 2).hold(3).move(560, 420, 8).hold(2, "end");

// Search: the field is clicked, three letters are typed, the list filters. v = letters typed.
const search = track().at(620, 470, "start").move(220, 130, 8).hold(1, "focus", 0, true).hold(2)
  .hold(3, "type", 1).hold(3, null, 2).hold(1, "typed", 3).hold(5).move(600, 430, 8).hold(2, "end");

// Settings: two switches are flipped. v runs 0 to 1 for the first switch, 1 to 2 for the third.
const settings = track().at(560, 480, "start").move(690, 150, 8).hold(1, "on-1", 0, true)
  .move(690, 150, 5, (k) => k).hold(2).move(690, 330, 9).hold(1, "on-2", 1, true)
  .move(690, 330, 5, (k) => 1 + k).hold(2).move(520, 470, 8).hold(2, "end");

export const CAPTURES: Record<string, Manifest> = {
  rows: {name: "rows", clip: {width: W, height: H}, frames: rows.frames},
  search: {name: "search", clip: {width: W, height: H}, frames: search.frames},
  settings: {name: "settings", clip: {width: W, height: H}, frames: settings.frames},
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const Panel: React.FC<{title: string; children: React.ReactNode}> = ({title, children}) => (
  <div style={{position: "absolute", inset: 0, background: P.surface, fontFamily: BRAND.font.body, color: P.ink}}>
    <div style={{position: "absolute", left: 40, top: 34, fontSize: 30, fontWeight: 650, letterSpacing: "-0.02em"}}>{title}</div>
    <div style={{position: "absolute", right: 40, top: 44, width: 120, height: 14, borderRadius: 7, background: P.line}} />
    {children}
  </div>
);
const Row: React.FC<{y: number; label: string; lift?: number}> = ({y, label, lift = 0}) => (
  <div
    style={{
      position: "absolute", left: 40, right: 40, top: y, height: 72, borderRadius: 14, display: "flex", alignItems: "center", gap: 22, padding: "0 24px",
      background: lift ? P.surface : P.canvas,
      boxShadow: lift ? `0 0 0 2px ${P.accent}, 2px 4px 8px -2px rgba(40,42,38,${0.25 * lift})` : "none",
      transform: `scale(${1 + 0.015 * lift})`,
      zIndex: lift ? 2 : 1,
    }}
  >
    <div style={{display: "grid", gridTemplateColumns: "6px 6px", gap: 4}}>
      {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{width: 6, height: 6, borderRadius: 3, background: P.muted}} />)}
    </div>
    <div style={{fontSize: 26, fontWeight: 550}}>{label}</div>
    <div style={{marginLeft: "auto", width: 140, height: 12, borderRadius: 6, background: P.line}} />
  </div>
);

const ROWS = ["Overview", "Rows", "Search", "Settings", "Archive"];
const RowsMock: React.FC<{v: number; press: number}> = ({v, press}) => (
  <Panel title="Rows">
    {ROWS.map((label, j) => {
      if (j === 0) return null;
      // rows 1 and 2 move up one slot as the dragged row passes them
      const up = j <= 2 ? clamp01(v - (j - 1)) : 0;
      return <Row key={label} y={ROW_Y(j) - 84 * up} label={label} />;
    })}
    <Row y={ROW_Y(0) + 84 * v} label={ROWS[0]} lift={Math.max(press, v > 0 && v < 2 ? 1 : 0)} />
  </Panel>
);

const ITEMS = ["Overview", "Rows", "Search", "Settings", "Members", "Archive"];
const QUERY = "set";
const SearchMock: React.FC<{v: number}> = ({v}) => {
  const q = QUERY.slice(0, Math.floor(v + 0.001));
  const hits = ITEMS.filter((x) => x.toLowerCase().includes(q));
  return (
    <Panel title="Search">
      <div style={{position: "absolute", left: 40, right: 40, top: 100, height: 64, borderRadius: 14, background: P.canvas, boxShadow: v > 0 || q ? `0 0 0 2px ${P.accent}` : "none", display: "flex", alignItems: "center", padding: "0 24px", fontSize: 28}}>
        {q ? <span>{q}<span style={{display: "inline-block", width: 2, height: 30, marginLeft: 2, verticalAlign: -5, background: P.ink}} /></span> : <span style={{color: P.muted}}>Search</span>}
      </div>
      {hits.map((label, i) => (
        <div key={label} style={{position: "absolute", left: 40, right: 40, top: 190 + i * 60, height: 48, display: "flex", alignItems: "center", gap: 18, fontSize: 25}}>
          <div style={{width: 28, height: 28, borderRadius: 8, background: P.line}} />
          {label}
        </div>
      ))}
    </Panel>
  );
};

const SWITCHES = ["Notifications", "Sync", "Compact rows", "Auto save"];
const SettingsMock: React.FC<{v: number}> = ({v}) => (
  <Panel title="Settings">
    {SWITCHES.map((label, i) => {
      const on = i === 0 ? clamp01(v) : i === 2 ? clamp01(v - 1) : i === 3 ? 1 : 0;
      return (
        <div key={label} style={{position: "absolute", left: 40, right: 40, top: 150 + i * 90 - 32, height: 64, display: "flex", alignItems: "center", fontSize: 27}}>
          {label}
          <div style={{marginLeft: "auto", width: 84, height: 46, borderRadius: 23, background: `color-mix(in srgb, ${P.accent} ${on * 100}%, ${P.line})`, position: "relative"}}>
            <div style={{position: "absolute", top: 5, left: 5 + on * 38, width: 36, height: 36, borderRadius: 18, background: P.surface}} />
          </div>
        </div>
      );
    })}
  </Panel>
);

export const MOCKS: Record<string, React.FC<{v: number; press: number}>> = {rows: RowsMock, search: SearchMock, settings: SettingsMock};
