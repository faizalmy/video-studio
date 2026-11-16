import React from 'react';
import { BRAND } from './brand';
import { LETTERS, Mark, WORD_W } from './Mark';

// Placeholder UI drawn in React, standing in for real captures of the brand's site and product.
// Neutral panels, generic labels, grey bars for data. Replace with real captures (one screenshot per step plus
// measured DOM boxes) when the film is for a real brand; keep the boxes the scenes measure in sync.
const P = BRAND.palette, FONT = BRAND.font.body;
export const hexMix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};
// a step from the surface toward the ink: 0 = surface, 1 = ink
export const tone = (dark: boolean, t: number) => (dark ? hexMix(P.ink, P.accent, t) : hexMix(P.canvas, P.ink, t));

type Box = { x: number; y: number; w: number; h: number };
const abs = (b: Box): React.CSSProperties => ({ position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h });

/* The site as a page, 1600 x 1300 page px. The nav logo, the toggle, the button and the two headline words sit on the
   boxes the site scene measures (meta). */
export const SitePage: React.FC<{ dark: boolean; meta: { word1: Box; word2: Box; moon: Box; cta: Box } }> = ({ dark, meta }) => {
  const bg = dark ? P.ink : P.canvas, ink = dark ? P.accent : P.ink, muted = P.muted, line = tone(dark, 0.1), panel = tone(dark, 0.04);
  const word = (b: Box, text: string) => <div style={{ ...abs(b), textAlign: 'center', font: `600 52px/59px ${FONT}`, letterSpacing: BRAND.track, color: ink }}>{text}</div>;
  const side = ['Overview', 'Rows', 'Search', 'Settings'];
  return (
    <div style={{ position: 'relative', width: 1600, height: 1300, background: bg, fontFamily: FONT, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 55, height: 1, background: line }} />
      <div style={{ position: 'absolute', left: 39.625 - 15.375, top: 27.375 - 15.375 }}>
        <svg width={(30.75 * WORD_W) / 100} height={30.75} viewBox={`0 0 ${WORD_W} 100`} style={{ position: 'absolute', overflow: 'visible' }}>
          {LETTERS.map((d, i) => <path key={i} d={d} fill={ink} />)}
        </svg>
        <Mark size={30.75} ink={ink} />
      </div>
      <div style={{ position: 'absolute', left: 190, top: 18, display: 'flex', gap: 32, font: `500 15px/20px ${FONT}`, color: muted }}>
        {['Overview', 'Docs', 'Settings'].map((t) => <div key={t}>{t}</div>)}
      </div>
      <div style={{ position: 'absolute', left: 900, top: 11.5, width: 220, height: 32, borderRadius: 8, background: panel, boxShadow: `inset 0 0 0 1px ${line}`, font: `400 14px/32px ${FONT}`, color: muted, paddingLeft: 12, boxSizing: 'border-box' }}>Search</div>
      <svg style={{ ...abs(meta.moon) }} viewBox="0 0 32 32">
        <circle cx={16} cy={16} r={8} fill="none" stroke={ink} strokeWidth={1.6} />
        <path d="M16 8A8 8 0 0 1 16 24Z" fill={ink} />
      </svg>
      <div style={{ ...abs(meta.cta), borderRadius: 8, background: ink, color: bg, font: `500 14px/32px ${FONT}`, textAlign: 'center' }}>Get started</div>
      <div style={{ position: 'absolute', right: 1600 - meta.word1.x - 8, top: meta.word1.y, font: `600 52px/59px ${FONT}`, letterSpacing: BRAND.track, color: ink }}>Your</div>
      {word(meta.word1, 'placeholder')}
      <div style={{ position: 'absolute', left: meta.word1.x + meta.word1.w - 8, top: meta.word1.y, font: `600 52px/59px ${FONT}`, letterSpacing: BRAND.track, color: ink }}>copy</div>
      <div style={{ position: 'absolute', right: 1600 - meta.word2.x - 8, top: meta.word2.y, font: `600 52px/59px ${FONT}`, letterSpacing: BRAND.track, color: ink }}>headline</div>
      {word(meta.word2, 'goes here')}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 352, textAlign: 'center', font: `400 22px ${FONT}`, color: muted }}>{BRAND.tagline}</div>
      <div style={{ position: 'absolute', left: 120, top: 440, width: 1360, height: 820, borderRadius: 16, background: panel, boxShadow: `inset 0 0 0 1px ${line}` }}>
        {side.map((t, i) => (
          <div key={t} style={{ position: 'absolute', left: 28, top: 32 + i * 40, font: `${i ? 400 : 600} 15px/20px ${FONT}`, color: i ? muted : ink }}>{t}</div>
        ))}
        <div style={{ position: 'absolute', left: 220, top: 0, bottom: 0, width: 1, background: line }} />
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 252 + i * 360, top: 32, width: 336, height: 120, borderRadius: 12, background: bg, boxShadow: `inset 0 0 0 1px ${line}` }}>
            <div style={{ position: 'absolute', left: 20, top: 22, width: 90, height: 10, borderRadius: 5, background: tone(dark, 0.2) }} />
            <div style={{ position: 'absolute', left: 20, top: 52, width: 150 - i * 30, height: 26, borderRadius: 6, background: tone(dark, 0.55) }} />
          </div>
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 252, right: 32, top: 184 + i * 64, height: 64, borderTop: `1px solid ${line}` }}>
            <div style={{ position: 'absolute', left: 16, top: 26, width: 180 + ((i * 53) % 120), height: 12, borderRadius: 6, background: tone(dark, 0.25) }} />
            <div style={{ position: 'absolute', left: 520, top: 26, width: 90, height: 12, borderRadius: 6, background: tone(dark, 0.15) }} />
          </div>
        ))}
      </div>
    </div>
  );
};

/* Product views for the product scene, drawn at the clip size the scene lays out. Every box the scene measures is a
   box drawn here. p = how far the drag has gone (0..1), at = the cursor in clip px. */
export type ViewKind = 'grid' | 'dash' | 'flow' | 'calendar';
const Bar: React.FC<{ x: number; y: number; w: number; c: string; h?: number }> = ({ x, y, w, c, h = 12 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: h / 2, background: c }} />
);
export const ProductView: React.FC<{ kind: ViewKind; dark: boolean; w: number; h: number; p: number; at: [number, number] }> = ({ kind, dark, w, h, p, at }) => {
  const bg = dark ? P.ink : P.canvas, ink = dark ? P.accent : P.ink, line = tone(dark, 0.12), panel = tone(dark, 0.04);
  const card = (b: Box, extra?: React.CSSProperties): React.CSSProperties => ({ ...abs(b), borderRadius: 12, background: panel, boxShadow: `inset 0 0 0 1px ${line}`, ...extra });
  const label = (x: number, y: number, t: string, c = P.muted) => <div style={{ position: 'absolute', left: x, top: y, font: `500 15px/20px ${FONT}`, color: c }}>{t}</div>;
  let body: React.ReactNode = null;
  if (kind === 'grid') {
    // card 16,8 1104 x 445; columns at 51 510 660 810 960 1060; rows 68 108 166 224 282 340 397 453
    const cols = [16, 51, 510, 660, 810, 960, 1060, 1120], rows = [68, 108, 166, 224, 282, 340, 397, 453];
    const R = rows.slice(1, -1), drag = 1, dy = p * (R[4] - R[drag]); // the second row is dragged three rows down
    const row = (y: number, hh: number, i: number, lit: boolean) => (
      <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: y - 8, height: hh, ...(lit ? { background: tone(dark, 0.1), boxShadow: `inset 0 0 0 1px ${tone(dark, 0.3)}`, borderRadius: 6 } : { borderTop: `1px solid ${line}` }) }}>
        <Bar x={cols[1] - 8} y={23} w={200 + ((i * 61) % 160)} c={tone(dark, lit ? 0.6 : 0.3)} />
        <Bar x={cols[2] - 8} y={23} w={70} c={tone(dark, 0.18)} />
        <Bar x={cols[3] - 8} y={23} w={90} c={tone(dark, 0.18)} />
        <Bar x={cols[4] - 8} y={23} w={80} c={tone(dark, 0.18)} />
      </div>
    );
    body = (
      <div style={card({ x: 16, y: 8, w: 1104, h: 445 })}>
        {label(35, 22, 'Rows', ink)}
        {['Name', 'Status', 'Owner', 'Updated', 'Size'].map((t, i) => label(cols[i + 1] - 8, 72, t))}
        {R.map((y, i) => i !== drag && row(i > drag && y <= R[drag] + dy + 29 ? y - 58 : y, 58, i, false))}
        {row(R[drag] + dy, 58, drag, true)}
      </div>
    );
  } else if (kind === 'dash') {
    // four cards at x 4 327 650 973 (311 wide), y 6..138; panel 154..600 with its header to 218
    body = (
      <>
        {[4, 327, 650, 973].map((x, i) => (
          <div key={x} style={card({ x, y: 6, w: 311, h: 132 })}>
            {label(20, 18, ['Overview', 'Rows', 'Search', 'Settings'][i])}
            <Bar x={20} y={62} w={120 + i * 22} h={28} c={tone(dark, 0.55)} />
          </div>
        ))}
        <div style={card({ x: 4, y: 154, w: 1280, h: 446 })}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 64, height: 1, background: line }} />
          {label(24, 22, 'Overview', ink)}
          {Array.from({ length: 24 }, (_, i) => {
            const x = 40 + i * 50, hh = 60 + ((i * 97) % 220), on = p > 0 && x + 30 >= 160 && x <= at[0]; // a range selected by the drag
            return <div key={i} style={{ position: 'absolute', left: x, top: 410 - hh, width: 30, height: hh, borderRadius: 6, background: tone(dark, on ? 0.7 : 0.2) }} />;
          })}
        </div>
      </>
    );
  } else if (kind === 'flow') {
    // nodes 240 x 83 at y 203; first at x 80, next 60 to its right; a third node is dragged across the canvas
    const nodes: [number, number][] = [[80, 203], [380, 203], [at[0] - 120, at[1] - 41]];
    const edge = (a: [number, number], c: [number, number], k: number) => {
      const x1 = a[0] + 240, y1 = a[1] + 41.5, x2 = c[0], y2 = c[1] + 41.5, m = (x1 + x2) / 2;
      return <path key={k} d={`M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`} fill="none" stroke={tone(dark, 0.4)} strokeWidth={2} strokeLinecap="round" />;
    };
    body = (
      <div style={{ ...abs({ x: 0, y: 0, w, h }), borderRadius: 12, background: panel, boxShadow: `inset 0 0 0 1px ${line}` }}>
        {label(24, 20, 'Flow', ink)}
        <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }}>{edge(nodes[0], nodes[1], 0)}{edge(nodes[1], nodes[2], 1)}</svg>
        {nodes.map(([x, y], i) => (
          <div key={i} style={{ ...abs({ x, y, w: 240, h: 83 }), borderRadius: 10, background: bg, boxShadow: `inset 0 0 0 1px ${tone(dark, i === 2 ? 0.45 : 0.18)}` }}>
            {label(18, 16, ['Start', 'Step', 'Step'][i], i === 2 ? ink : P.muted)}
            <Bar x={18} y={50} w={120 - i * 20} c={tone(dark, 0.25)} />
          </div>
        ))}
      </div>
    );
  } else {
    // card 16,8 1568 wide; label column 16..240; header to 86, rows 132 tall; one event dragged across the week
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], cw = (1584 - 240) / 7;
    body = (
      <div style={card({ x: 16, y: 8, w: 1568, h: 598 })}>
        {days.map((d, i) => label(224 + i * cw + 16, 30, d))}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 78, height: 1, background: line }} />
        {[0, 1, 2, 3].map((r) => (
          <React.Fragment key={r}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 78 + r * 132, height: 1, background: line }} />
            {label(16, 92 + r * 132, `${9 + r * 2}:00`)}
          </React.Fragment>
        ))}
        {days.map((_, i) => <div key={i} style={{ position: 'absolute', left: 224 + i * cw, top: 0, bottom: 0, width: 1, background: line }} />)}
        {[[2, 1], [4, 2], [5, 0]].map(([c, r], i) => (
          <div key={i} style={{ position: 'absolute', left: 224 + c * cw + 8, top: 86 + r * 132, width: cw - 16, height: 110, borderRadius: 8, background: tone(dark, 0.12) }} />
        ))}
        <div style={{ position: 'absolute', left: at[0] - 16 - cw / 2 + 8, top: at[1] - 8 - 30, width: cw - 16, height: 110, borderRadius: 8, background: tone(dark, 0.75) }}>
          <Bar x={14} y={16} w={90} c={tone(dark, 0.2)} />
        </div>
      </div>
    );
  }
  return <div style={{ position: 'relative', width: w, height: h, fontFamily: FONT }}>{body}</div>;
};
