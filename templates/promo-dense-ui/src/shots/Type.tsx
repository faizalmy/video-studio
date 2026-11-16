// Type shots on the dark grained stage: the ask, the file tree, the add chips, the code edit and the install
// command. Replace every string with real ones from your product: the prompt, your tree, a real line of a real
// file, your CLI's own output (prompt, chips and install lines live in brand.ts).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { BRAND } from '../brand';
import { EASE, mix, ramp } from '../lib/Polish';
import { ScreenStill } from '../lib/screens';
import { MONO, Pointer, Stage, pressAt } from '../lib/ui';
import { WhipBlur } from '../lib/take';

const P = BRAND.palette;
const FG = P.ink, DIM = P.muted, FAINT = P.line, SURF = P.surface;
const caretOn = (f: number) => (Math.floor(f / 8) % 2 === 0 ? 1 : 0.15);
const typed = (text: string, f: number, from: number, cpf: number) =>
  text.slice(0, Math.max(0, Math.min(text.length, Math.floor((f - from) * cpf))));

export const ASK_TEXT = BRAND.copy.prompt;

// shot 3: the prompt types into a dark composer and the pointer sends it (60f)
export const Ask: React.FC = () => {
  const f = useCurrentFrame();
  const W = 1240, H = 132, top = 474, SEND = { x: 960 + W / 2 - 28 - 38, y: top + H / 2 };
  const land = ramp(f, 0, 16, EASE.snappy);
  const t = typed(ASK_TEXT, f, 6, 1.5);
  const pt = ramp(f, 30, 18, EASE.swift);
  const down = ramp(f, 49, 2, EASE.linear) * (1 - ramp(f, 52, 6, EASE.out));
  return (
    <Stage>
      <div style={{
        position: 'absolute', left: 960 - W / 2, top, width: W, height: H, borderRadius: 22, background: SURF,
        outline: `1px solid ${FAINT}`, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center',
        padding: '0 28px 0 44px', gap: 24, boxSizing: 'border-box', transform: `scale(${mix(1.18, 1, land).toFixed(4)})`,
      }}>
        <div style={{ flex: 1, fontFamily: BRAND.font.display, fontSize: 50, fontWeight: 600, letterSpacing: '-0.025em', color: FG, whiteSpace: 'pre' }}>
          {t}<span style={{ display: 'inline-block', width: 4, height: 50, background: FG, verticalAlign: -8, marginLeft: 6, borderRadius: 2, opacity: f < 48 ? caretOn(f) : 0 }} />
        </div>
        <div style={{ width: 76, height: 76, borderRadius: 14, background: down > 0 ? '#c8c8c8' : FG, color: P.canvas, display: 'grid', placeItems: 'center', transform: `scale(${(1 - 0.06 * down).toFixed(3)})` }}>
          <svg width={34} height={34} viewBox="0 0 24 24"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
      {f >= 28 && <Pointer x={mix(1500, SEND.x + 4, pt)} y={mix(860, SEND.y + 6, pt) + Math.sin(Math.PI * pt) * 26} press={pressAt(f, 50)} opacity={ramp(f, 28, 5, EASE.out)} />}
    </Stage>
  );
};

// shot 3b: the app lands as a window, slides right and shrinks while its files open out as a tree on the left;
// the last line is the file the next shot grows from
const TREE: [number, string][] = [
  [0, 'components/'], [1, 'panels/'], [2, 'overview/'], [3, 'rail.tsx'], [3, 'data.tsx'], [3, 'panel.tsx'],
  [3, 'search.tsx'], [3, 'menu.tsx'], [3, 'overview.tsx'],
];
export const Tree: React.FC = () => {
  const f = useCurrentFrame();
  const grow = ramp(f, 16, 10, EASE.swift);
  const mv = ramp(f, 0, 12, EASE.smooth);
  const win = mix(0.8, 0.4, mv);
  return (
    <Stage>
      <div style={{
        position: 'absolute', left: mix(960, 1420, mv) - 960 * win, top: 540 - 540 * win, width: 1920 * win, height: 1080 * win, overflow: 'hidden',
        borderRadius: 16, outline: '1px solid rgba(255,255,255,0.12)', opacity: 1 - ramp(f, 12, 10, EASE.out),
      }}>
        <ScreenStill kind="overview" t={8} w={1920 * win} h={1080 * win} />
      </div>
      <div style={{ position: 'absolute', left: 380, top: 190, fontFamily: MONO, fontSize: 46, lineHeight: '72px' }}>
        {TREE.map(([d, name], i) => {
          const t = ramp(f, 2 + i * 1.6, 5, EASE.out);
          const last = i === TREE.length - 1;
          return (
            <div key={name} style={{
              paddingLeft: d * 56, color: name.endsWith('/') ? DIM : FG, opacity: t * (last ? 1 : 1 - grow * 0.85),
              transform: `translateX(${((1 - t) * -16).toFixed(1)}px)${last ? ` scale(${mix(1, 1.35, grow).toFixed(3)})` : ''}`,
              transformOrigin: '0 50%',
            }}>{name}</div>
          );
        })}
      </div>
    </Stage>
  );
};

// shot 4a: two chips slide in from the edges and join on a link mark, then smear off to the right as streaks
// (the Streaks overlay picks up from there)
export const Chips: React.FC = () => {
  const f = useCurrentFrame();
  const j = ramp(f, 2, 18, EASE.snappy);
  const [a, b] = BRAND.copy.chips;
  const chip = (x: number, solid: boolean): React.CSSProperties => ({
    position: 'absolute', top: 500, left: x, height: 80, padding: '0 34px', borderRadius: 40, display: 'flex', alignItems: 'center',
    fontFamily: BRAND.font.display, fontSize: 42, fontWeight: 600, letterSpacing: '-0.02em', boxSizing: 'border-box', whiteSpace: 'nowrap',
    background: solid ? FG : SURF, color: solid ? P.canvas : FG, outline: solid ? 'none' : `1px solid ${FAINT}`,
  });
  const smear = ramp(f, 33, 12, EASE.exit);
  return (
    <Stage>
      {smear > 0 && <WhipBlur id="chipsmear" amount={smear * 80} />}
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${(smear * 700).toFixed(1)}px)`, opacity: 1 - smear, filter: smear > 0 ? 'url(#chipsmear)' : undefined }}>
        <div style={chip(mix(140, 640, j), false)}>{a}</div>
        <div style={{ position: 'absolute', top: 516, left: 846, width: 48, height: 48, borderRadius: 24, background: FG, opacity: ramp(f, 16, 4, EASE.out), display: 'grid', placeItems: 'center' }}>
          <svg width={26} height={26} viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke={P.canvas} strokeWidth={2.8} strokeLinecap="round" /></svg>
        </div>
        <div style={chip(mix(1500, 910, j), true)}>{b}</div>
      </div>
    </Stage>
  );
};

// shot 5a (100f): one value of a real file gets retyped big, then the line shrinks into its place in the file.
// Use a real file of yours; keep the edited line at index 13, or move ROW and COL with it.
const FILE_NAME = 'components/panels/overview-panel.tsx';
const FILE = [
  '"use client"', '', 'import { useState } from "react"', 'import {', '  Panel,', '  PanelHeader,', '  PanelBody,',
  '  Swatch,', '} from "@/components/panel"', '', 'import { Card, CardContent } from "@/components/ui/card"', '',
  'export function OverviewPanel() {', '  const [value, setValue] = useState<string | null>("#22c55e")', '', '  return (', '    <Card className="w-fit">',
  '      <CardContent>', '        <div className="flex flex-col items-center gap-5">', '          <Panel', '            value={value}',
  '            onValueChange={setValue}', '            aria-label="Overview"', '          >', '            <PanelHeader className="size-56">',
  '              <Swatch className="size-full" />', '            </PanelHeader>', '            <PanelBody',
];
const ROW = 13, COL = 28; // the edited line, and the column its value starts after the prefix
const KW = new Set(['import', 'from', 'export', 'function', 'const', 'return']);
const CC = { fn: P.accent, kw: '#e0a3c8', str: '#9fd8a8', p: DIM };
const tokens = (line: string) => line.split(/("[^"]*")/).flatMap((part, i) =>
  i % 2 ? [<span key={`s${i}`} style={{ color: CC.str }}>{part}</span>]
    : part.split(/(\b\w+\b)/).map((w, j) => <span key={`${i}-${j}`} style={{ color: KW.has(w) ? CC.kw : /^use[A-Z]/.test(w) || /^[A-Z]/.test(w) ? CC.fn : w.trim() && /\w/.test(w) ? FG : CC.p }}>{w}</span>));
const ED = { x: 340, y: 120, w: 1240, h: 820, fs: 21, lh: 27.5, pad: 34, gut: 64 };
const ADV = 0.6; // mono advance per em
export const Code: React.FC = () => {
  const f = useCurrentFrame();
  const old = '"#f43f5e"', next = '"#22c55e"';
  const sel = f >= 18 && f < 26;
  const val = f < 26 ? old : typed(next, f, 26, 0.5);
  const sh = ramp(f, 50, 26, EASE.smooth);
  const BIG = 72, k = mix(1, ED.fs / BIG, sh);
  const bigW = 35 * BIG * ADV;
  const x0 = 960 - bigW / 2, y0 = 470;
  const x1 = ED.x + ED.pad + ED.gut + COL * ED.fs * ADV, y1 = ED.y + ED.pad + ROW * ED.lh;
  const ed = ramp(f, 58, 16, EASE.out);
  const swap = ramp(f, 74, 6, EASE.linear); // crossfade to the editor's own line so width rounding never shows
  return (
    <Stage>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontFamily: MONO, fontSize: 26, color: DIM, opacity: 1 - sh }}>{FILE_NAME.split('/').pop()}</div>
      <div style={{
        position: 'absolute', left: ED.x, top: ED.y, width: ED.w, height: ED.h, borderRadius: 16, background: '#121514', outline: '1px solid rgba(255,255,255,0.08)',
        opacity: ed, transform: `scale(${mix(1.04, 1, ed) * mix(1, 1.03, ramp(f, 76, 24, EASE.linear))})`, overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', left: ED.pad, top: ED.pad - ED.lh + 10, fontFamily: MONO, fontSize: 17, color: DIM }}>{FILE_NAME}</div>
        {FILE.map((line, i) => (
          <div key={i} style={{ position: 'absolute', left: ED.pad, top: ED.pad + 10 + i * ED.lh, fontFamily: MONO, fontSize: ED.fs, lineHeight: `${ED.lh}px`, whiteSpace: 'pre',
            opacity: i === ROW ? swap : 1, background: i === ROW ? 'rgba(159,179,255,0.08)' : undefined, width: ED.w - 2 * ED.pad }}>
            <span style={{ display: 'inline-block', width: ED.gut, color: '#4a4f4c' }}>{i + 1}</span>{tokens(line)}
          </div>
        ))}
      </div>
      <div style={{
        position: 'absolute', left: mix(x0, x1, sh), top: mix(y0, y1 + 10, sh), fontFamily: MONO, fontSize: BIG, color: FG, whiteSpace: 'pre', letterSpacing: 0,
        transform: `scale(${k.toFixed(4)})`, transformOrigin: '0 0', opacity: 1 - swap,
      }}>
        <span style={{ color: CC.fn }}>useState</span><span style={{ color: CC.p }}>{'<'}</span><span style={{ color: CC.kw }}>string</span>
        <span style={{ color: CC.p }}>{' | '}</span><span style={{ color: CC.kw }}>null</span><span style={{ color: CC.p }}>{'>('}</span>
        <span style={{ color: CC.str, background: sel ? 'rgba(159,179,255,0.28)' : 'transparent', borderRadius: 6 }}>{val}</span>
        <span style={{ display: 'inline-block', width: 5, height: 72, background: FG, verticalAlign: -12, opacity: f >= 26 && f < 50 ? caretOn(f) : 0 }} />
        <span style={{ color: CC.p }}>{')'}</span>
      </div>
    </Stage>
  );
};

// shot 8a: the install command from your public docs, then the CLI's own lines
export const Install: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <div style={{ position: 'absolute', left: 300, top: 360, fontFamily: MONO }}>
        <div style={{ fontSize: 56, color: FG, whiteSpace: 'pre' }}>
          <span style={{ color: DIM }}>$ </span>{typed(BRAND.command, f, 3, 1.4)}
          <span style={{ display: 'inline-block', width: 5, height: 56, background: FG, verticalAlign: -9, marginLeft: 4, opacity: f < 34 ? caretOn(f) : 0 }} />
        </div>
        <div style={{ marginTop: 34, fontSize: 36, lineHeight: '56px' }}>
          {BRAND.copy.installOut.map(([at, line, tick]) => f >= at && (
            <div key={line} style={{ color: tick ? FG : DIM, paddingLeft: tick ? 0 : 52, opacity: ramp(f, at, 3, EASE.out) }}>
              {tick && <span style={{ color: '#9fd8a8' }}>{'✔ '}</span>}{tick ? line : `- ${line}`}
            </div>
          ))}
        </div>
      </div>
    </Stage>
  );
};
