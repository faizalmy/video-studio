import React from 'react';
import { Easing } from 'remotion';

// A neutral stand-in for the recorded take: a generic records table drawn in React at the take's own size
// (1440x860 css px at 3x = 4320x2580 take px), reacting to take time the way the recording would. Event boxes in
// public/take/events.json are this layout's boxes x3. Replace it with your own recording: see TEMPLATE.md.
export type Ev = { t: number; kind: string; box?: number[]; text?: string; key?: string; id?: string };
export const CSS = { w: 1440, h: 860, dpr: 3 };

const THEME = {
  dark: { bg: '#0a0a0a', panel: '#141414', raised: '#1c1c1c', line: '#262626', text: '#f5f5f4', muted: '#a3a3a3', faint: '#525252', sel: '#262626' },
  light: { bg: '#ffffff', panel: '#ffffff', raised: '#ffffff', line: '#e5e5e5', text: '#0a0a0a', muted: '#737373', faint: '#d4d4d4', sel: '#f5f5f5' },
};

// layout (css px)
const PAD = 32;
const TABLE = { y: 216, rowH: 52, headH: 44, rows: 10 };
const COLS = [
  { k: 'check', x: 32, w: 48 },
  { k: 'Name', x: 80, w: 400 },
  { k: 'Status', x: 480, w: 220 },
  { k: 'Owner', x: 700, w: 260 },
  { k: 'Updated', x: 960, w: 220 },
  { k: 'Amount', x: 1180, w: 228 },
];
const rowY = (r: number) => TABLE.y + TABLE.headH + r * TABLE.rowH;
const STATUS = ['Open', 'Draft', 'Done', 'Open', 'Paused', 'Done', 'Open', 'Draft', 'Done', 'Open'];

// the drawn cursor glides to each target in 0.55 s (cubic-bezier .33,.9,.3,1), starting 0.62 s before the logged
// action, so its path replays exactly from events.json (the recording script drew the same glide)
const GLIDE = Easing.bezier(0.33, 0.9, 0.3, 1);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const cursorAt = (ev: Ev[], t: number, start: [number, number]) => {
  let p = start;
  for (const e of ev) {
    if (!e.box || !['hover', 'click'].includes(e.kind)) continue;
    const t0 = e.t - 0.62;
    if (t < t0) break;
    const k = GLIDE(Math.min(1, (t - t0) / 0.55));
    p = [lerp(p[0], e.box[0] + e.box[2] / 2, k), lerp(p[1], e.box[1] + e.box[3] / 2, k)];
  }
  return p;
};

const k01 = (t: number, a: number, d: number) => Math.max(0, Math.min(1, (t - a) / d));
const out = Easing.bezier(0.22, 1, 0.36, 1);

export const PlaceholderBlock: React.FC<{ t: number; events: Ev[]; theme: 'dark' | 'light' }> = ({ t, events, theme }) => {
  const c = THEME[theme];
  const at = (id: string) => events.find((e) => e.id === id)?.t ?? Infinity;
  const hovered = events.filter((e) => e.id?.startsWith('hover-row') && t >= e.t).pop();
  const hoverRow = hovered && t < hovered.t + 1.3 ? Number(hovered.id!.split('-')[2]) : -1;
  const menu = t >= at('menu-open') && t < at('menu-pick') + 0.05;
  const menuK = out(k01(t, at('menu-open') + 0.05, 0.18));
  const sorted = t >= at('menu-pick');
  const clear = at('clear');
  const selected = [0, 1, 2].filter((r) => t >= at(`check-${r}`) && t < clear);
  const typeEv = events.find((e) => e.id === 'type');
  const typed = typeEv && t >= typeEv.t ? (typeEv.text ?? '').slice(0, Math.floor((t - typeEv.t) / 0.12) + 1) : '';
  const focus = t >= at('search') && t < at('open-row');
  const sheetK = out(k01(t, at('open-row') + 0.1, 0.35)) * (1 - out(k01(t, at('close-sheet') + 0.05, 0.3)));
  const press = events.some((e) => e.kind === 'click' && t >= e.t - 0.04 && t < e.t + 0.12);
  const [cx, cy] = cursorAt(events, t, [CSS.w * CSS.dpr / 2, CSS.h * CSS.dpr / 2]).map((v) => v / CSS.dpr);
  const font = 'system-ui, -apple-system, "Segoe UI", sans-serif';
  const box = (x: number, y: number, w: number, h: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box' });
  const bar = (w: number, color = c.faint, h = 8) => <div style={{ width: w, height: h, borderRadius: h / 2, background: color }} />;

  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: CSS.w, height: CSS.h, transform: `scale(${CSS.dpr})`, transformOrigin: '0 0', background: c.bg, color: c.text, fontFamily: font, overflow: 'hidden' }}>
      {/* header: title, search, new */}
      <div style={{ ...box(PAD, 32, 400, 40), display: 'flex', alignItems: 'center', fontSize: 22, fontWeight: 600 }}>Records</div>
      <div style={{ ...box(1040, 34, 240, 36), border: `1px solid ${focus ? c.muted : c.line}`, borderRadius: 8, display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: 14, color: typed ? c.text : c.muted, background: c.panel }}>
        {typed || 'Search'}
        {focus && Math.floor(t * 2.2) % 2 === 0 && <span style={{ width: 1.5, height: 16, background: c.text, marginLeft: 1 }} />}
      </div>
      <div style={{ ...box(1296, 34, 112, 36), borderRadius: 8, background: c.text, color: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 500 }}>New</div>
      {/* stat cards */}
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ ...box(PAD + i * 348, 96, 332, 96), border: `1px solid ${c.line}`, borderRadius: 12, background: c.panel, padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span style={{ fontSize: 13, color: c.muted }}>Metric {i + 1}</span>
          <span style={{ fontSize: 26, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{[128, 42, 76, 9][i]}</span>
        </div>
      ))}
      {/* table */}
      <div style={{ ...box(PAD, TABLE.y, CSS.w - 2 * PAD, TABLE.headH + TABLE.rows * TABLE.rowH + 48), border: `1px solid ${c.line}`, borderRadius: 12, background: c.panel }} />
      {COLS.map((col) => (
        <div key={col.k} style={{ ...box(col.x, TABLE.y, col.w, TABLE.headH), display: 'flex', alignItems: 'center', padding: '0 16px', fontSize: 13, color: c.muted, gap: 6 }}>
          {col.k === 'check' ? <Check on={false} c={c} /> : col.k}
          {col.k === 'Status' && sorted && <span style={{ fontSize: 11 }}>↑</span>}
        </div>
      ))}
      {Array.from({ length: TABLE.rows }, (_, r) => {
        const y = rowY(r);
        const sel = selected.includes(r);
        const status = sorted ? [...STATUS].sort()[r] : STATUS[r];
        return (
          <div key={r} style={{ ...box(PAD + 1, y, CSS.w - 2 * PAD - 2, TABLE.rowH), borderTop: `1px solid ${c.line}`, background: sel || r === hoverRow ? c.sel : 'transparent' }}>
            <div style={{ ...box(16 - 1, 18, 16, 16) }}><Check on={sel} c={c} /></div>
            <div style={{ ...box(80 - 33, 0, 400, TABLE.rowH), display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px' }}>
              <div style={{ width: 24, height: 24, borderRadius: 12, background: c.faint }} />
              <span style={{ fontSize: 14 }}>Item {String(r + 1).padStart(2, '0')}</span>
            </div>
            <div style={{ ...box(480 - 33, 0, 220, TABLE.rowH), display: 'flex', alignItems: 'center', padding: '0 16px' }}>
              <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 6, border: `1px solid ${c.line}`, color: c.muted }}>{status}</span>
            </div>
            <div style={{ ...box(700 - 33, 0, 260, TABLE.rowH), display: 'flex', alignItems: 'center', padding: '0 16px' }}>{bar(90 + (r * 37) % 80)}</div>
            <div style={{ ...box(960 - 33, 0, 220, TABLE.rowH), display: 'flex', alignItems: 'center', padding: '0 16px' }}>{bar(70 + (r * 23) % 40)}</div>
            <div style={{ ...box(1180 - 33, 0, 228, TABLE.rowH), display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 16px', fontSize: 14, fontVariantNumeric: 'tabular-nums' }}>{(r * 317 + 120).toLocaleString('en-US')}</div>
          </div>
        );
      })}
      <div style={{ ...box(PAD, rowY(TABLE.rows), 400, 48), display: 'flex', alignItems: 'center', padding: '0 16px', fontSize: 13, color: c.muted }}>10 of 48 rows</div>
      {/* column header menu */}
      {menu && (
        <div style={{ ...box(480, 264, 220, 168), border: `1px solid ${c.line}`, borderRadius: 10, background: c.raised, padding: 12, display: 'flex', flexDirection: 'column', opacity: 0.4 + 0.6 * menuK, transform: `translateY(${(1 - menuK) * -6}px)`, boxShadow: '0 2px 6px rgba(0,0,0,0.18)' }}>
          {['Sort ascending', 'Sort descending', 'Hide column', 'Pin column'].map((s, i) => (
            <div key={s} style={{ height: 36, display: 'flex', alignItems: 'center', padding: '0 8px', fontSize: 14, borderRadius: 6, background: i === 0 && t >= at('menu-pick') - 0.6 ? c.sel : 'transparent' }}>{s}</div>
          ))}
        </div>
      )}
      {/* bulk action bar */}
      {selected.length > 0 && (
        <div style={{ ...box(520, 748, 400, 52), border: `1px solid ${c.line}`, borderRadius: 12, background: c.raised, display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', fontSize: 14, boxShadow: '0 2px 6px rgba(0,0,0,0.18)' }}>
          <span style={{ width: 140 }}>{selected.length} selected</span>
          {['Archive', 'Export'].map((s) => (
            <span key={s} style={{ width: 96, height: 32, borderRadius: 8, border: `1px solid ${c.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: s === 'Archive' && t >= at('hover-archive') ? c.sel : 'transparent' }}>{s}</span>
          ))}
        </div>
      )}
      {/* side sheet */}
      {sheetK > 0.001 && (
        <div style={{ ...box(1000 + (1 - sheetK) * 440, 0, 440, CSS.h), borderLeft: `1px solid ${c.line}`, background: c.panel, padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', fontSize: 20, fontWeight: 600 }}>Item 05<span style={{ marginLeft: 'auto', fontSize: 18, color: c.muted, width: 28, textAlign: 'center' }}>×</span></div>
          <div style={{ display: 'flex', gap: 18, fontSize: 14, color: c.muted, borderBottom: `1px solid ${c.line}`, paddingBottom: 12 }}><span style={{ color: c.text }}>Details</span><span>Activity</span><span>Notes</span></div>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontSize: 12, color: c.muted }}>Field {i + 1}</span>
              <div style={{ height: 36, borderRadius: 8, border: `1px solid ${c.line}`, display: 'flex', alignItems: 'center', padding: '0 12px' }}>{bar(120 + i * 30)}</div>
            </div>
          ))}
        </div>
      )}
      {/* the pointer, as the recording would show it */}
      <svg width={20} height={22} viewBox="0 0 20 22" style={{ position: 'absolute', left: cx - 1.5, top: cy - 1.5, overflow: 'visible', transformOrigin: '1.5px 1.5px', transform: `scale(${press ? 0.88 : 1})` }}>
        <path d="M1.5 1.5v16.2l4.3-4.1 2.9 6.6 2.7-1.2-2.9-6.5h6.1z" fill={theme === 'dark' ? '#fff' : '#000'} stroke={theme === 'dark' ? '#000' : '#fff'} strokeWidth={1.3} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const Check: React.FC<{ on: boolean; c: (typeof THEME)['dark'] }> = ({ on, c }) => (
  <div style={{ width: 16, height: 16, borderRadius: 4, border: `1px solid ${on ? c.text : c.faint}`, background: on ? c.text : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    {on && <svg width={10} height={10} viewBox="0 0 10 10"><path d="M2 5.2l2 2 4-4.4" stroke={c.bg} strokeWidth={1.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
  </div>
);
