import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Dot} from './Dot';
import {Burst, CENTER_THUMB, kp, kv, lerpRect, Rect, Thumb} from './kit';
import {App, FH, FW, H, paneToApp, W} from './App';
import {pointerAt, Slug, stepAt} from './Capture';
import {CHAT_VIEW, PANE_VIEW} from './Demo';
import {DOT, Mark} from './Mark';
import {BRAND} from './brand';
import {b, clamp01, ease, INK, INK_2, LINE, MUTED, PAPER, SANS} from './timing';

// Vertical Short, 1080x1920. Centre column x 540; nothing that matters below y ~1500 (Shorts UI covers it).
const D = 30; // dot size
const CX = FW / 2;

// where the logo's dot sits for a mark of `size` with its box at (x, y)
const dotOf = (x: number, y: number, size: number) => ({x: x + (DOT.cx / 100) * size, y: y + (DOT.cy / 100) * size});

const vel = (f: number, at: (g: number) => {x: number; y: number}) => {
  const a = at(f);
  const p = at(f - 1);
  return {...a, vx: a.x - p.x, vy: a.y - p.y};
};

// the mark at the top of the category scenes
const MARK = {size: 150, x: CX - 75, y: 200};
const MARK_DOT = dotOf(MARK.x, MARK.y, MARK.size);

/* ---------- 1. Intro (hook): frame 0 is close on the UI live in the app's preview pane, the dot edits a cell and the
   grid recomputes; the camera pulls back to the pane, pans left to the chat that added it, then the window folds away
   and the dot lands as the mark's dot ---------- */
export const INTRO = b(8);
const HOOK: Slug = 'demo-b';
const HOOK_STEP0 = 15; // pointer already gliding in at frame 0
const HOOK_RATE = 0.4; // capture steps per film frame: press ~f22, "16" typed, grid recomputes by ~1.5 s
const hookLocal = (f: number) => (HOOK_STEP0 + f * HOOK_RATE) / HOOK_RATE; // pointerAt/stepAt take frames at a rate
const FOLD_AT = b(5.5);
const CELL = paneToApp({x: 457, y: 305}); // the Drinks Target cell
const hookCam = (f: number): [number, number, number] => {
  const k: [number, number, number, number][] = [
    [0, CELL.x + 40, CELL.y + 10, 2.4],
    [b(2.5), CELL.x + 60, CELL.y + 20, 2.15],
    [b(3.6), PANE_VIEW[0], CELL.y + 230, PANE_VIEW[2]],
    [b(4.8), CHAT_VIEW[0], H / 2 + 330, CHAT_VIEW[2]],
  ];
  return [kv(f, k.map(([t, x]) => [t, x])), kv(f, k.map(([t, , y]) => [t, y])), kv(f, k.map(([t, , , s]) => [t, s]))];
};
// the window sits inset on the stage from frame 0
const HOOK_INSET: Rect = {x: 70, y: 320, w: FW - 140, h: 1150};
const hookRect = (f: number): Rect => lerpRect(HOOK_INSET, CENTER_THUMB, ease(clamp01((f - FOLD_AT) / b(1.5))));
const hookScr = (f: number, p: {x: number; y: number}) => {
  const [cx, cy, sc] = hookCam(f);
  const r = hookRect(f);
  const a = r.w / FW;
  return {x: r.x + (FW / 2 - cx * sc + p.x * sc) * a, y: r.y + (r.h - FH * a) / 2 + (FH / 2 - cy * sc + p.y * sc) * a};
};
const introDot = (f: number) => {
  const onGrid = (g: number) => {
    const p = pointerAt(HOOK, hookLocal(g), HOOK_RATE);
    const off = ease(clamp01((HOOK_STEP0 + g * HOOK_RATE - 26) / 6)); // after the press, step off the cell so the typed value shows
    return hookScr(g, paneToApp({x: p.x + 40 * off, y: p.y + 28 * off}));
  };
  if (f < b(6)) return onGrid(f);
  const from = onGrid(b(6));
  return kp(f, [[b(6), from.x, from.y], [b(6.7), from.x + 160, from.y - 260], [b(7.5), MARK_DOT.x, MARK_DOT.y]]);
};
export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const [cx, cy, sc] = hookCam(f);
  const r = hookRect(f);
  const a = r.w / FW;
  const winOp = 1 - clamp01((f - b(6.5)) / b(1));
  const markIn = ease(clamp01((f - b(6)) / b(1.5)));
  const d = vel(f, introDot);
  const local = hookLocal(f);
  const press = (f < b(6) && pointerAt(HOOK, local, HOOK_RATE).press === 1) || Math.abs(f - b(7.5)) < 6;
  const pressAt = Math.round((24 - HOOK_STEP0) / HOOK_RATE);
  const ring = f >= b(7.5) - 6 ? (f - b(7.5) + 6) / 26 : (f - pressAt) / 26;
  return (
    <AbsoluteFill>
      {winOp > 0 && (
        <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, overflow: 'hidden', borderRadius: 32, border: `1px solid ${LINE}`, boxShadow: '0 3px 8px rgba(10,10,10,0.07)', opacity: winOp}}>
          <div style={{position: 'absolute', top: (r.h - FH * a) / 2, width: FW, height: FH, transform: `scale(${a})`, transformOrigin: '0 0'}}>
            <div style={{position: 'absolute', width: W, height: H, transformOrigin: '0 0', transform: `translate(${FW / 2 - cx * sc}px, ${FH / 2 - cy * sc}px) scale(${sc})`}}>
              <App
                frame={f}
                title="New page"
                messages={[
                  {m: {kind: 'user', text: 'Add this table to my page'}, at: -999},
                  {m: {kind: 'tools', text: 'Used 2 tools'}, at: -999},
                  {m: {kind: 'widget', text: `${BRAND.name}  ${HOOK}`}, at: -999},
                  {m: {kind: 'reply', text: 'Added it to the page. It is open in the preview pane beside this chat.'}, at: -999},
                ]}
                composer=""
                sent
                pane={{slug: HOOK, step: stepAt(HOOK, local, HOOK_RATE), label: 'Preview'}}
              />
            </div>
          </div>
        </div>
      )}
      {markIn > 0 && (
        <div style={{position: 'absolute', left: MARK.x, top: MARK.y, opacity: markIn, transform: `scale(${0.85 + 0.15 * markIn})`}}>
          <Mark size={MARK.size} ink={INK} parts={['ring']} />
        </div>
      )}
      <Dot x={d.x} y={d.y} size={D} vx={d.vx} vy={d.vy} pose={press ? 'press' : 'rest'} ring={ring >= 0 && ring <= 1 ? ring : -1} />
    </AbsoluteFill>
  );
};

/* ---------- 2. Row: item thumbnails arrive on the kicks in a 3-column grid, the category heading types in ---------- */
export const ROW = b(8);
export const ROW_SLUGS = ['item-1', 'item-2', 'demo-b', 'demo-a', 'demo-c', 'item-3', 'item-4'];
const TW = 316;
const TH = 211;
const rowRect = (i: number): Rect => {
  const col = i % 3;
  const row = Math.floor(i / 3);
  const n = row < 2 ? 3 : 1; // 3, 3, then the last one centred
  const x0 = CX - (n * TW + (n - 1) * 20) / 2;
  return {x: x0 + col * (TW + 20), y: 720 + row * (TH + 20), w: TW, h: TH};
};
// the brand's verbatim category heading (brand.ts), set on two lines
const HEADING = BRAND.heading.split(' ');
const HEAD_BREAK = Math.ceil(HEADING.length / 2);
const HEADING_TOP = 420;
const Heading: React.FC<{words: number; style?: React.CSSProperties}> = ({words, style}) => (
  <div style={{position: 'absolute', left: 40, right: 40, top: HEADING_TOP, textAlign: 'center', fontFamily: SANS, fontSize: 66, lineHeight: 1.18, fontWeight: 600, letterSpacing: '-0.015em', color: INK, ...style}}>
    {[HEADING.slice(0, HEAD_BREAK), HEADING.slice(HEAD_BREAK)].map((line, l) => (
      <div key={l}>
        {line.map((w, i) => (
          <span key={i} style={{opacity: i + l * HEAD_BREAK < words ? 1 : 0, marginRight: '0.26em'}}>
            {w}
          </span>
        ))}
      </div>
    ))}
  </div>
);
const rowDot = (f: number) =>
  kp(f, [
    [0, MARK_DOT.x, MARK_DOT.y],
    [b(1), 120, 830],
    [b(3), 960, 1060],
    [b(5), 200, 1290],
    [b(6.5), 860, 1290],
    [b(8), CX + 50, 900],
  ]);
export const Row: React.FC = () => {
  const f = useCurrentFrame();
  const d = vel(f, rowDot);
  const words = Math.max(0, Math.min(HEADING.length, Math.floor((f - b(2)) / (b(4) / HEADING.length)) + 1));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: MARK.x, top: MARK.y}}>
        <Mark size={MARK.size} ink={INK} parts={['ring']} />
      </div>
      <Heading words={words} />
      {ROW_SLUGS.map((s, i) => {
        const at = b(0.5 + i * 0.5);
        const k = ease(clamp01((f - at) / 14));
        if (f < at) return null;
        const r = rowRect(i);
        return <Thumb key={s} slug={s} r={{...r, y: r.y + (1 - k) * 60}} opacity={0.2 + 0.8 * k} />;
      })}
      <Dot x={d.x} y={d.y} size={D} vx={d.vx} vy={d.vy} />
    </AbsoluteFill>
  );
};

/* ---------- 3. Connect: thumbnails scatter, the connector dialog, the dot presses Add, all gather into one ---------- */
export const CONNECT = b(4);
const cloud = (i: number): Rect => {
  const spots = [[-300, -640], [290, -560], [-330, 640], [300, 560], [-320, -80], [330, 60], [0, -760]];
  const [dx, dy] = spots[i];
  return {x: CX + dx - 150, y: 960 + dy - 100, w: 300, h: 200};
};
// dialog geometry: everything below has a fixed height so the Add button's centre is known without measuring
const DLG = {x: 70, y: 690, w: FW - 140, pad: 44};
const DLG_TITLE = 48;
const FIELD = 30 + 10 + 76; // label line, gap, input
const BTN_H = 72;
const GAP = 28;
const ADD_W = 140;
const DLG_H = DLG.pad * 2 + DLG_TITLE + GAP + FIELD + GAP + FIELD + GAP + BTN_H;
const ADD = {x: DLG.x + DLG.w - DLG.pad - ADD_W / 2, y: DLG.y + DLG_H - DLG.pad - BTN_H / 2};
const connectDot = (f: number) =>
  kp(f, [
    [0, CX + 50, 900],
    [b(1.3), ADD.x, ADD.y],
    [b(2), ADD.x, ADD.y],
    [b(3.2), CX, 960],
    [b(4), CX, 960],
  ]);
export const Connect: React.FC = () => {
  const f = useCurrentFrame();
  const scatter = ease(clamp01(f / b(1)));
  const gather = ease(clamp01((f - b(2.6)) / b(1.4)));
  const dialog = ease(clamp01((f - 8) / 18)) * (1 - ease(clamp01((f - b(2.2)) / 16)));
  const d = vel(f, connectDot);
  const press = Math.abs(f - b(2)) < 6;
  const hero = ROW_SLUGS.indexOf('demo-a');
  const headOut = clamp01(f / 16);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: MARK.x, top: MARK.y - headOut * 30, opacity: 1 - headOut}}>
        <Mark size={MARK.size} ink={INK} parts={['ring']} />
      </div>
      <Heading words={HEADING.length} style={{top: HEADING_TOP + headOut * 30, opacity: 1 - headOut}} />
      {[...ROW_SLUGS.keys()].sort((x, y) => (x === hero ? 1 : y === hero ? -1 : 0)).map((i) => {
        const s = ROW_SLUGS[i];
        const a = rowRect(i);
        const c = cloud(i);
        const end = i === hero ? CENTER_THUMB : {x: CX - 60, y: 960 - 40, w: 120, h: 80};
        const t1 = lerpRect(a, c, scatter);
        const r = lerpRect(t1, end, gather);
        const rot = (i % 2 ? 3 : -3) * scatter * (1 - gather);
        const op = i === hero ? 1 : 1 - gather;
        return <Thumb key={s} slug={s} r={r} rot={rot} opacity={op} />;
      })}
      {dialog > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: DLG.x,
            top: DLG.y,
            width: DLG.w,
            height: DLG_H,
            boxSizing: 'border-box',
            background: PAPER,
            borderRadius: 32,
            border: `1px solid ${LINE}`,
            boxShadow: '0 4px 14px rgba(10,10,10,0.08)',
            padding: DLG.pad,
            fontFamily: SANS,
            opacity: dialog,
            transform: `translateY(${(1 - dialog) * 20}px) scale(${0.97 + 0.03 * dialog})`,
            display: 'flex',
            flexDirection: 'column',
            gap: GAP,
          }}
        >
          <div style={{height: DLG_TITLE, fontSize: 40, fontWeight: 600, color: INK, display: 'flex', alignItems: 'center'}}>Add connector</div>
          {[
            ['Name', BRAND.name],
            ['Server URL', `https://${BRAND.site}`],
          ].map(([l, v]) => (
            <div key={l} style={{height: FIELD, display: 'flex', flexDirection: 'column', gap: 10}}>
              <span style={{height: 30, fontSize: 26, color: MUTED}}>{l}</span>
              <div style={{height: 76, boxSizing: 'border-box', border: `2px solid ${LINE}`, borderRadius: 18, padding: '0 24px', display: 'flex', alignItems: 'center', fontSize: 32, color: INK}}>{v}</div>
            </div>
          ))}
          <div style={{height: BTN_H, display: 'flex', justifyContent: 'flex-end', gap: 16}}>
            <div style={{height: BTN_H, padding: '0 30px', boxSizing: 'border-box', borderRadius: 18, border: `2px solid ${LINE}`, display: 'flex', alignItems: 'center', fontSize: 30, color: INK_2}}>Cancel</div>
            <div style={{height: BTN_H, width: ADD_W, borderRadius: 18, background: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, color: PAPER}}>Add</div>
          </div>
        </div>
      )}
      <Burst x={ADD.x} y={ADD.y} t={(f - b(2)) / 32} />
      <Dot x={d.x} y={d.y} size={D} vx={d.vx} vy={d.vy} pose={press ? 'press' : 'rest'} ring={press ? (f - b(2) + 6) / 26 : -1} />
    </AbsoluteFill>
  );
};

/* ---------- Carousel: the current thumbnail slides out, the next stops in the centre ---------- */
export const Carousel: React.FC<{dur: number; from: string; to: string; pass: string[]}> = ({dur, from, to, pass}) => {
  const f = useCurrentFrame();
  const list = [from, ...pass, to];
  const step = CENTER_THUMB.w + 60;
  const shift = ease(clamp01(f / (dur - 6))) * (list.length - 1) * step;
  const prevShift = ease(clamp01((f - 1) / (dur - 6))) * (list.length - 1) * step;
  const bob = Math.sin((f / (dur - 1)) * Math.PI); // 0 on the first and last frame: the dot hands off at the centre
  return (
    <AbsoluteFill>
      {list.map((s, i) => {
        const x = CENTER_THUMB.x + i * step - shift;
        const centred = 1 - Math.min(1, Math.abs(x - CENTER_THUMB.x) / step);
        const sc = 0.82 + 0.18 * centred;
        const r = {x: x + (CENTER_THUMB.w * (1 - sc)) / 2, y: CENTER_THUMB.y + (CENTER_THUMB.h * (1 - sc)) / 2, w: CENTER_THUMB.w * sc, h: CENTER_THUMB.h * sc};
        // side thumbs fade in and out at the ends so the cut to and from the demo does not pop them
        const edge = clamp01(Math.min(f, dur - 1 - f) / 10);
        return <Thumb key={s + i} slug={s} r={r} opacity={centred + (1 - centred) * 0.35 * edge} />;
      })}
      <Dot x={CX} y={960 - bob * 400} size={D} vx={-(shift - prevShift) * 0.25} vy={0} />
    </AbsoluteFill>
  );
};

/* ---------- Rows: six rows of item thumbnails sliding in turn directions, the dot runs down the middle ---------- */
export const ROWS = b(4);
const ALL = Array.from({length: 28}, (_, i) => `item-${i + 5}`);
export const Rows: React.FC = () => {
  const f = useCurrentFrame();
  const inK = ease(clamp01(f / b(1)));
  const out = ease(clamp01((f - b(3.2)) / b(0.8)));
  const w = 330;
  const h = 220;
  const rows = [0, 1, 2, 3, 4, 5].map((r) => [...ALL.slice((r * 5) % ALL.length), ...ALL].slice(0, 5));
  const d = vel(f, (g) => kp(g, [[0, CX, 960], [b(0.8), 160, 260], [b(3.4), 920, 1500], [b(4), CX, 960]]));
  return (
    <AbsoluteFill>
      {rows.map((row, r) =>
        row.map((s, i) => {
          const dir = r % 2 ? 1 : -1;
          const x = -200 + i * (w + 24) + dir * f * 0.9 + (r % 2 ? -160 : 0);
          const y = 150 + r * (h + 24);
          return <Thumb key={s + r} slug={s} r={{x, y: y + (1 - inK) * 50 * (r - 2.5), w, h}} opacity={inK * (1 - out)} />;
        }),
      )}
      {/* the demo's thumbnail settles into the rows as they arrive */}
      <Thumb slug="demo-c" r={CENTER_THUMB} opacity={1 - inK} />
      <Dot x={d.x} y={d.y} size={D} vx={d.vx} vy={d.vy} />
    </AbsoluteFill>
  );
};

/* ---------- End: the dot as the caret types the brand's tagline on two lines, the lines fold into the wordmark ---------- */
const END_LINES = BRAND.tagline; // verbatim, wrapped (brand.ts)
const END_FONT = 84;
const END_LH = 1.15;
const LOCK_H = 180;
const LOCK_FONT = LOCK_H * 0.62;
// letters rise one after another; the whole name is in by the time the lock has eased to 1
const STAGGER = 0.6 / Math.max(1, BRAND.name.length - 1);
const textW = (s: string, font = `600 ${END_FONT}px ${SANS}`) => {
  const c = document.createElement('canvas').getContext('2d');
  if (!c) return s.length * END_FONT * 0.52;
  c.font = font;
  return c.measureText(s).width;
};
export const End: React.FC = () => {
  const f = useCurrentFrame();
  const total = END_LINES.join('').length;
  const typeAt = b(1);
  const cps = (b(5) - typeAt) / total;
  const typed = Math.max(0, Math.min(total, Math.floor((f - typeAt) / cps)));
  const fold = ease(clamp01((f - b(6.5)) / b(1.5)));
  const lock = ease(clamp01((f - b(7.2)) / b(1.4)));
  // the lockup: the mark (ring only; the dot is the cursor, landing in its seat) and the name, centred as one
  const gap = LOCK_H * 0.22;
  const nameW = textW(BRAND.name, `600 ${LOCK_FONT}px ${SANS}`);
  const LOCK = {x: CX - (LOCK_H + gap + nameW) / 2, y: 900 - LOCK_H / 2};
  const home = dotOf(LOCK.x, LOCK.y, LOCK_H);
  const caret = f >= typeAt - 2 && f < b(6.5);
  const lineY = (l: number) => 900 + (l - 0.5) * END_FONT * END_LH;
  // the dot takes over where the second line's caret ends
  const handoff = {x: CX + textW(END_LINES[1]) / 2 + 16, y: lineY(1)};
  const landAt = b(9);
  const d = vel(f, (g) => kp(g, [[0, CX, 960], [typeAt - 2, CX, 960], [b(6.5), handoff.x, handoff.y], [b(8), CX + 140, 640], [landAt, home.x, home.y]]));
  const press = Math.abs(f - landAt) < 6;
  let left = typed;
  return (
    <AbsoluteFill>
      {fold < 1 &&
        END_LINES.map((line, l) => {
          const n = Math.min(line.length, left);
          left -= n;
          const active = caret && (l === 1 ? typed > END_LINES[0].length : typed <= END_LINES[0].length);
          return (
            <div key={l} style={{position: 'absolute', left: 0, right: 0, top: lineY(l) - (END_FONT * END_LH) / 2, height: END_FONT * END_LH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontSize: END_FONT, fontWeight: 600, letterSpacing: '-0.015em', color: INK, opacity: 1 - fold, transform: `scale(${1 - 0.35 * fold})`, filter: `blur(${fold * 6}px)`}}>
              {/* full line laid out invisibly so typed text keeps its final position */}
              <span style={{position: 'relative'}}>
                <span style={{visibility: 'hidden'}}>{line}</span>
                <span style={{position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap'}}>
                  {line.slice(0, n)}
                  {active && <span style={{display: 'inline-block', width: 9, height: END_FONT * 0.9, borderRadius: 5, background: INK, marginLeft: 6, verticalAlign: 'middle'}} />}
                </span>
              </span>
            </div>
          );
        })}
      {lock > 0 && (
        <div style={{position: 'absolute', left: LOCK.x, top: LOCK.y, height: LOCK_H, display: 'flex', alignItems: 'center', gap, opacity: lock}}>
          <Mark size={LOCK_H} ink={INK} parts={['ring']} />
          <div style={{display: 'flex', fontFamily: SANS, fontSize: LOCK_FONT, fontWeight: 600, letterSpacing: '-0.02em', color: INK, lineHeight: 1}}>
            {[...BRAND.name].map((ch, i) => (
              <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${(1 - ease(clamp01(lock * 1.6 - i * STAGGER))) * 30}px)`, opacity: clamp01(lock * 1.6 - i * STAGGER)}}>{ch}</span>
            ))}
          </div>
        </div>
      )}
      {!caret && <Dot x={d.x} y={d.y} size={kv(f, [[b(8), D], [landAt, (DOT.r * 2 * LOCK_H) / 100]])} vx={f < landAt ? d.vx : 0} vy={f < landAt ? d.vy : 0} pose={press ? 'press' : 'rest'} />}
      <div style={{position: 'absolute', left: 0, right: 0, top: LOCK.y + LOCK_H + 50, textAlign: 'center', fontFamily: SANS, fontSize: 44, color: MUTED, opacity: clamp01((f - b(9.5)) / 20)}}>{BRAND.site}</div>
    </AbsoluteFill>
  );
};
