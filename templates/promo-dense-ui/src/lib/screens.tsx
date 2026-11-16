// Placeholder product screens, drawn in React. They stand in for the live takes and stills of a real product:
// replace <Screen> with your own capture (an OffthreadVideo of a take, or an Img of a still) when you have one.
// The base screen is 1920x1205 = a 3840x2410 take at half scale, with a 110 px browser bar on top, so the take-px
// crops in Promo.tsx frame it the same way they framed the real takes.
import React from 'react';
import { BRAND } from '../brand';
import { hash } from './Polish';
import { SANS } from './ui';
import { Mark } from '../Mark';

export type ScreenKind = 'overview' | 'board' | 'rows' | 'chart';
export const BASE = { w: 1920, h: 1205, bar: 110.5 };
const S = BRAND.screen;

// the board's event bars in frame px at full bleed: [left, centre y - 16, width, tint]; the Streaks overlay lands on
// exactly these, mapped through the window scale
export const BOARD_BARS: [number, number, number, number][] = [
  [563, 128, 795, 4], [832, 163, 256, 0], [26, 288, 256, 0], [295, 288, 256, 1], [832, 288, 526, 2],
  [26, 446, 256, 0], [295, 446, 256, 0], [563, 446, 256, 3], [1100, 446, 256, 0],
  [26, 606, 256, 0], [295, 606, 256, 0], [832, 606, 256, 1], [295, 765, 256, 0], [832, 765, 256, 1],
];

const Line: React.FC<{ w: number; h?: number; c?: string; style?: React.CSSProperties }> = ({ w, h = 12, c = S.faint, style }) => (
  <div style={{ width: w, height: h, borderRadius: h / 2, background: c, flexShrink: 0, ...style }} />
);
const Label: React.FC<{ children: React.ReactNode; size?: number; c?: string; w?: number }> = ({ children, size = 22, c = S.ink, w }) => (
  <div style={{ fontSize: size, fontWeight: 600, color: c, letterSpacing: '-0.01em', width: w, whiteSpace: 'nowrap' }}>{children}</div>
);
const Panel: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <div style={{ position: 'absolute', background: S.panel, borderRadius: 16, outline: `1px solid ${S.faint}`, boxSizing: 'border-box', padding: 28, overflow: 'hidden', ...style }}>{children}</div>
);

const NAV = ['Overview', 'Rows', 'Search', 'Settings'];
const Sidebar: React.FC<{ active: number }> = ({ active }) => (
  <div style={{ position: 'absolute', left: 0, top: BASE.bar, width: 250, bottom: 0, background: S.panel, borderRight: `1px solid ${S.faint}`, padding: '34px 28px', boxSizing: 'border-box' }}>
    <Mark size={44} color={S.ink} />
    <div style={{ marginTop: 44, display: 'flex', flexDirection: 'column', gap: 26 }}>
      {NAV.map((n, i) => <Label key={n} c={i === active ? S.ink : S.muted}>{n}</Label>)}
      {[120, 150, 100, 136].map((w, i) => <Line key={i} w={w} />)}
    </div>
  </div>
);

const Overview: React.FC<{ t: number; v: number }> = ({ t, v }) => (
  <>
    {['Overview', 'Rows', 'Search', 'Settings'].map((n, i) => (
      <Panel key={n} style={{ left: 290 + i * 400, top: 220, width: 376, height: 170 }}>
        <Label c={S.muted} size={20}>{n}</Label>
        <Line w={120 + 100 * hash(i, v)} h={34} c={S.ink} style={{ marginTop: 30, opacity: 0.85 }} />
      </Panel>
    ))}
    <Panel style={{ left: 290, top: 420, width: 1576, height: 440 }}>
      <Label>Overview</Label>
      <div style={{ position: 'absolute', left: 28, right: 28, bottom: 28, height: 320, display: 'flex', alignItems: 'flex-end', gap: 14 }}>
        {Array.from({ length: 36 }, (_, i) => (
          <div key={i} style={{ flex: 1, borderRadius: 6, background: i % 7 === 3 ? S.tints[1] : S.faint,
            height: `${(18 + 78 * hash(i, v + 2) + 6 * Math.sin(t * 2 + i * 0.6)).toFixed(1)}%` }} />
        ))}
      </div>
    </Panel>
    <Panel style={{ left: 290, top: 890, width: 1576, height: 290 }}>
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} style={{ display: 'flex', gap: 40, alignItems: 'center', height: 46 }}>
          <Line w={28} h={28} /><Line w={260 + 200 * hash(i, v + 3)} /><Line w={160} /><Line w={90} c={S.tints[(i + v) % 5]} />
        </div>
      ))}
    </Panel>
  </>
);

const Rows: React.FC<{ t: number; v: number }> = ({ t, v }) => {
  const shown = Math.min(15, Math.floor(4 + t * 3)); // rows stream in as the take plays
  const hi = Math.floor(t * 1.5) % Math.max(1, shown);
  return (
    <Panel style={{ left: 290, top: 220, width: 1576, height: 960, padding: 0 }}>
      <div style={{ display: 'flex', gap: 24, alignItems: 'center', height: 90, padding: '0 32px', borderBottom: `1px solid ${S.faint}` }}>
        <Label>Rows</Label><div style={{ flex: 1 }} />
        <div style={{ width: 420, height: 50, borderRadius: 12, outline: `1px solid ${S.faint}`, display: 'flex', alignItems: 'center', padding: '0 18px', boxSizing: 'border-box' }}>
          <Label c={S.muted} size={20}>Search</Label>
        </div>
      </div>
      {Array.from({ length: shown }, (_, i) => (
        <div key={i} style={{ display: 'flex', gap: 48, alignItems: 'center', height: 57, padding: '0 32px', background: i === hi ? '#efefec' : undefined, borderBottom: `1px solid ${S.faint}` }}>
          <Line w={24} h={24} /><Line w={220 + 160 * hash(i, v)} c={i === hi ? S.muted : S.faint} /><Line w={180} /><Line w={120 + 80 * hash(i, v + 1)} /><div style={{ flex: 1 }} /><Line w={80} c={S.tints[(i * 3 + v) % 5]} />
        </div>
      ))}
    </Panel>
  );
};

const Chart: React.FC<{ t: number; v: number }> = ({ t, v }) => {
  const W = 1520, H = 560;
  const pts = Array.from({ length: 41 }, (_, i) => [i * (W / 40), H * (0.25 + 0.5 * hash(i, v + 5) * 0.6 + 0.35 * (1 - i / 40))]);
  const ruler = (0.2 + 0.6 * ((t * 0.12) % 1)) * W; // a ruler that travels while the take plays
  return (
    <>
      <Panel style={{ left: 290, top: 220, width: 1576, height: 660 }}>
        <Label>Overview</Label>
        <svg width={W} height={H} style={{ position: 'absolute', left: 28, top: 80 }}>
          {[0.25, 0.5, 0.75].map((y) => <line key={y} x1={0} x2={W} y1={H * y} y2={H * y} stroke={S.faint} strokeWidth={2} />)}
          <path d={`M${pts.map((p) => p.join(' ')).join(' L')} L${W} ${H} L0 ${H} Z`} fill={S.tints[1]} opacity={0.25} />
          <path d={`M${pts.map((p) => p.join(' ')).join(' L')}`} fill="none" stroke={S.ink} strokeWidth={3} strokeLinejoin="round" />
          <line x1={ruler} x2={ruler} y1={0} y2={H} stroke={S.muted} strokeWidth={2} strokeLinecap="round" />
          <circle cx={ruler} cy={pts[Math.round((ruler / W) * 40)][1]} r={9} fill={S.ink} />
        </svg>
      </Panel>
      {[0, 1, 2].map((i) => (
        <Panel key={i} style={{ left: 290 + i * 532, top: 910, width: 512, height: 270 }}>
          <Label c={S.muted} size={20}>{['Rows', 'Search', 'Settings'][i]}</Label>
          <Line w={140 + 120 * hash(i, v + 7)} h={34} c={S.ink} style={{ marginTop: 26, opacity: 0.85 }} />
          <Line w={380} style={{ marginTop: 40 }} /><Line w={300} style={{ marginTop: 18 }} />
        </Panel>
      ))}
    </>
  );
};

const Board: React.FC<{ t: number }> = ({ t }) => (
  <>
    <div style={{ position: 'absolute', left: 26, top: BASE.bar + 22, display: 'flex', gap: 24, alignItems: 'center' }}>
      <Mark size={36} color={S.ink} /><Label size={26}>Board</Label><Line w={110} h={30} /><Line w={70} h={30} />
    </div>
    {Array.from({ length: 25 }, (_, i) => {
      const c = i % 5, r = Math.floor(i / 5);
      return <div key={i} style={{ position: 'absolute', left: 20 + c * 269, top: BASE.bar + 112 + r * 158.5, width: 269, height: 158.5, boxSizing: 'border-box', border: `1px solid ${S.faint}`, background: S.panel }}>
        <div style={{ position: 'absolute', right: 14, top: 10 }}><Line w={22} h={14} /></div>
      </div>;
    })}
    {BOARD_BARS.map(([x, y, w, tint], i) => (
      <div key={i} style={{ position: 'absolute', left: x, top: BASE.bar + y + 1, width: w, height: 30, borderRadius: 8, background: S.tints[tint],
        transform: i === 7 ? `translateX(${(Math.min(1, Math.max(0, t - 3)) * 269).toFixed(1)}px)` : undefined }}>
        <Line w={Math.min(140, w - 40)} h={8} c="rgba(255,255,255,0.75)" style={{ margin: '11px 14px' }} />
      </div>
    ))}
    <Panel style={{ left: 1385, top: BASE.bar + 112, width: 515, height: 792 }}>
      <Label>Settings</Label>
      {Array.from({ length: 9 }, (_, i) => <Line key={i} w={200 + 220 * hash(i, 11)} style={{ marginTop: 34 }} />)}
    </Panel>
  </>
);

// one product screen at base size; `t` = take seconds (drives its small live changes), `v` = layout variant
export const ScreenBase: React.FC<{ kind: ScreenKind; t: number; v?: number }> = ({ kind, t, v = 0 }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: BASE.w, height: BASE.h, background: S.bg, fontFamily: SANS, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: BASE.bar, background: '#e9e9e6', display: 'flex', alignItems: 'center', gap: 18, padding: '0 36px', boxSizing: 'border-box' }}>
      {[0, 1, 2].map((i) => <Line key={i} w={18} h={18} c="#cfcfcb" />)}
      <div style={{ marginLeft: 220, width: 760, height: 50, borderRadius: 25, background: S.panel, display: 'flex', alignItems: 'center', padding: '0 26px', boxSizing: 'border-box' }}>
        <Label c={S.muted} size={20}>{BRAND.domain}</Label>
      </div>
    </div>
    {kind !== 'board' && <Sidebar active={kind === 'rows' ? 1 : 0} />}
    {kind !== 'board' && (
      <div style={{ position: 'absolute', left: 290, top: BASE.bar + 36, display: 'flex', gap: 20, alignItems: 'center' }}>
        <Label size={34}>{kind === 'rows' ? 'Rows' : 'Overview'}</Label><Line w={90} h={30} />
      </div>
    )}
    {kind === 'overview' && <Overview t={t} v={v} />}
    {kind === 'rows' && <Rows t={t} v={v} />}
    {kind === 'chart' && <Chart t={t} v={v} />}
    {kind === 'board' && <Board t={t} />}
  </div>
);

// a screen cropped to the page (no browser bar) and scaled to cover w x h, for stills on the wall, tree and mosaic
export const ScreenStill: React.FC<{ kind: ScreenKind; t: number; v?: number; w: number; h: number; style?: React.CSSProperties }> = ({ kind, t, v, w, h, style }) => {
  const s = Math.max(w / 1920, h / 1080);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden', ...style }}>
      <div style={{ position: 'absolute', left: (w - 1920 * s) / 2, top: (h - 1080 * s) / 2 - BASE.bar * s, width: BASE.w, height: BASE.h, transform: `scale(${s})`, transformOrigin: '0 0' }}>
        <ScreenBase kind={kind} t={t} v={v} />
      </div>
    </div>
  );
};
