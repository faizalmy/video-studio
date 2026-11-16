import React from 'react';
import {Mark} from './Mark';
import {BRAND} from './brand';
import {CaptureLayer, Slug} from './Capture';
import {FAINT, INK, INK_2, LINE, MUTED, PAPER, SANS, WASH} from './timing';

// A generic desktop chat app with a tool's UI open in the right pane (a neutral mock: put your own product's real
// layout here if the film shows it). For the vertical film the window is 1920 wide and tall enough that one column
// (chat, or the pane) at camera scale 1.1 fills the 1080x1920 frame; type is set larger to read on a phone.
export const W = 1920;
export const H = Math.round(1920 / 1.1);
export const FW = 1080; // the Short's frame
export const FH = 1920;
export const SIDEBAR = 252;
export const PANE_X = 938;
export const PANE_HEAD = 72;
export const PANE_W = W - PANE_X;
const CAP_S = PANE_W / 1228; // capture css px -> app px
// a capture point (css px) in app coordinates
export const paneToApp = (p: {x: number; y: number}) => ({x: PANE_X + p.x * CAP_S, y: PANE_HEAD + 18 + p.y * CAP_S});
const SERIF = BRAND.font.serif;

const Ico: React.FC<{d: string; size?: number; color?: string}> = ({d, size = 20, color = INK_2}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const I = {
  plus: 'M12 5v14M5 12h14',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  box: 'M4 6h16v12H4zM4 10h16',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  sliders: 'M4 8h10M18 8h2M4 16h4M12 16h8M16 6v4M10 14v4',
  mic: 'M12 4a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v3',
  wave: 'M5 10v4M9 7v10M13 9v6M17 6v12M21 10v4',
  chev: 'M9 6l6 6-6 6',
  down: 'M6 9l6 6 6-6',
  pin: 'M14 4l6 6-3 1-4 4 1 4-2 1-4-4-4 4M9 11l4 4',
  expand: 'M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7',
  x: 'M6 6l12 12M18 6L6 18',
  enter: 'M9 10l-4 4 4 4M5 14h11a3 3 0 0 0 3-3V5',
  share: 'M12 15V4M8 8l4-4 4 4M5 13v6h14v-6',
  pane: 'M4 5h16v14H4zM13 5v14',
};

export type Msg =
  | {kind: 'user'; text: string}
  | {kind: 'tools'; text: string}
  | {kind: 'widget'; text: string}
  | {kind: 'reply'; text: string}
  | {kind: 'status'; text: string; time: string};

const Sidebar: React.FC = () => (
  <div style={{position: 'absolute', left: 0, top: 0, width: SIDEBAR, height: H, background: WASH, borderRight: `1px solid ${LINE}`, fontFamily: SANS}}>
    <div style={{display: 'flex', gap: 9, padding: '22px 22px'}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{width: 14, height: 14, borderRadius: 7, background: '#d4d4d4'}} />
      ))}
    </div>
    <div style={{display: 'flex', flexDirection: 'column', gap: 6, padding: '18px 14px'}}>
      {[
        [I.plus, 'New'],
        [I.search, 'Search'],
        [I.folder, 'Projects'],
        [I.box, 'Files'],
        [I.clock, 'History'],
        [I.sliders, 'Settings'],
      ].map(([d, t]) => (
        <div key={t} style={{display: 'flex', alignItems: 'center', gap: 14, padding: '10px 10px', fontSize: 24, color: INK_2}}>
          <Ico d={d} />
          {t}
        </div>
      ))}
      <div style={{height: 22}} />
      {['Pinned', 'Recents'].map((t) => (
        <div key={t} style={{display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px', fontSize: 17, color: MUTED}}>
          {t}
          <Ico d={I.chev} size={14} color={FAINT} />
        </div>
      ))}
    </div>
    <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, borderTop: `1px solid ${LINE}`, padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 12, fontSize: 17, color: INK_2}}>
      <Mark size={26} ink={INK} />
      {BRAND.name}
      <div style={{marginLeft: 'auto'}}>
        <Ico d={I.pane} size={20} color={MUTED} />
      </div>
    </div>
  </div>
);

const Message: React.FC<{m: Msg}> = ({m}) => {
  if (m.kind === 'user')
    return (
      <div style={{alignSelf: 'flex-end', maxWidth: 600, background: '#f2f2f2', borderRadius: 18, padding: '18px 26px', fontSize: 28, lineHeight: 1.4, color: INK}}>
        {m.text}
      </div>
    );
  if (m.kind === 'tools')
    return (
      <div style={{display: 'flex', alignItems: 'center', gap: 6, fontSize: 24, color: MUTED}}>
        {m.text}
        <Ico d={I.chev} size={14} color={FAINT} />
      </div>
    );
  if (m.kind === 'widget')
    return (
      <div style={{display: 'flex', flexDirection: 'column', gap: 8, fontSize: 24, color: MUTED}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, color: INK_2}}>
          <Mark size={20} ink={INK} />
          {m.text}
        </div>
        <div style={{display: 'flex', gap: 18, paddingLeft: 30}}>
          <span>Showing in another pane</span>
          <span style={{color: INK_2}}>↗ Show here</span>
        </div>
      </div>
    );
  if (m.kind === 'status')
    return (
      <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 25, color: MUTED}}>
        <div style={{width: 10, height: 10, borderRadius: 5, background: INK}} />
        <span style={{color: INK_2}}>{m.text}</span>
        <span>{m.time}</span>
        <Ico d={I.chev} size={14} color={FAINT} />
      </div>
    );
  return <div style={{fontFamily: SERIF, fontSize: 31, lineHeight: 1.55, color: INK}}>{m.text}</div>;
};

// cy: centre of the 92 px input box, above the 34 px footer row and the 34 px bottom margin
export const COMPOSER = {x: SIDEBAR + 34, w: PANE_X - SIDEBAR - 68, cy: H - 34 - 34 - 46, send: {x: PANE_X - 34 - 26 - 17, y: H - 34 - 34 - 46}};
export const COMPOSER_FONT = 28;
const COMPOSER_LH = 39;
const COMPOSER_TEXT_W = COMPOSER.w - 52 - 34 - 16; // box minus padding, send button and a gap
// width of a string in the composer's font
export const composerTextW = (s: string) => {
  const c = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  if (!c) return s.length * COMPOSER_FONT * 0.5;
  c.font = `${COMPOSER_FONT}px ${SANS}`;
  return c.measureText(s).width;
};
// the full prompt broken into lines once, so typed words never hop lines; the box grows upward like a chat composer
export const wrapPrompt = (s: string) => {
  const lines: string[] = [];
  for (const w of s.split(' ')) {
    const last = lines[lines.length - 1];
    if (last !== undefined && composerTextW(`${last} ${w}`) <= COMPOSER_TEXT_W) lines[lines.length - 1] = `${last} ${w}`;
    else lines.push(w);
  }
  return lines;
};

// caret: the film's dot in its caret pose, drawn inline at the end of the typed text
export const Composer: React.FC<{text: string; full?: string; caret?: boolean; width: number; sent?: boolean}> = ({text, full, caret, width, sent}) => {
  // typed text laid into the full prompt's lines; the box shows only lines that have started
  const lines: string[] = [];
  let left = text.length;
  for (const l of wrapPrompt(full && text ? full : text)) {
    if (left <= 0 && lines.length) break;
    lines.push(l.slice(0, Math.max(0, left)));
    left -= l.length + 1;
  }
  const n = Math.max(1, lines.length);
  return (
    <div style={{width, fontFamily: SANS}}>
      <div style={{display: 'flex', alignItems: 'flex-end', height: 92 + (n - 1) * COMPOSER_LH, boxSizing: 'border-box', padding: `0 26px ${(92 - COMPOSER_LH) / 2}px`, border: `1.5px solid #dcdcdc`, borderRadius: 26, background: PAPER, fontSize: COMPOSER_FONT, lineHeight: `${COMPOSER_LH}px`}}>
        <div style={{color: text ? INK : FAINT, whiteSpace: 'nowrap'}}>
          {text
            ? lines.map((l, i) => (
                <div key={i} style={{display: 'flex', alignItems: 'center', height: COMPOSER_LH}}>
                  {l}
                  {caret && i === lines.length - 1 && <span style={{display: 'inline-block', width: 7, height: 42, borderRadius: 4, background: INK, marginLeft: 3, boxShadow: `0 0 0 2px ${PAPER}`}} />}
                </div>
              ))
            : <div style={{display: 'flex', alignItems: 'center', height: COMPOSER_LH}}>
                {caret ? <span style={{display: 'inline-block', width: 7, height: 42, borderRadius: 4, background: INK, marginLeft: 3, boxShadow: `0 0 0 2px ${PAPER}`}} /> : 'Reply'}
              </div>}
        </div>
        <div style={{marginLeft: 'auto', marginBottom: (COMPOSER_LH - 34) / 2, width: 34, height: 34, flexShrink: 0, borderRadius: 10, background: text && !sent ? INK : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Ico d={I.enter} size={18} color={text && !sent ? PAPER : FAINT} />
        </div>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '14px 12px 0', fontSize: 18, color: MUTED, whiteSpace: 'nowrap'}}>
        <Ico d={I.plus} size={20} color={INK_2} />
        <Ico d={I.mic} size={20} color={INK_2} />
        <Ico d={I.wave} size={20} color={INK_2} />
      </div>
    </div>
  );
};

// messages carry an appear time; each rises 14 px into place as it lands (visible once landed, never gated)
export type Shown = {m: Msg; at: number};

export const App: React.FC<{
  frame: number;
  title: string;
  messages: Shown[];
  composer: string;
  composerFull?: string; // the whole prompt being typed, for stable line breaks
  caret?: boolean;
  sent?: boolean;
  paneOpen?: number; // 0..1 slide-in of the right pane
  pane?: {slug: Slug; step: number; label: string};
}> = ({frame, title, messages, composer, composerFull, caret, sent, paneOpen = 1, pane}) => {
  const chatW = PANE_X - SIDEBAR;
  const shown = messages.filter((s) => frame >= s.at);
  return (
    <div style={{position: 'absolute', inset: 0, width: W, height: H, background: PAPER, overflow: 'hidden', fontFamily: SANS}}>
      <Sidebar />
      <div style={{position: 'absolute', left: SIDEBAR, top: 0, width: chatW, height: H}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 8, height: 76, padding: '0 34px', fontSize: 25, color: INK}}>
          {title}
          <Ico d={I.down} size={16} color={MUTED} />
          <div style={{marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, color: INK_2}}>
            <Ico d={I.share} size={18} />
            Share
          </div>
        </div>
        <div style={{position: 'absolute', left: 34, right: 34, bottom: 210, display: 'flex', flexDirection: 'column', gap: 26}}>
          {shown.map((s, i) => {
            const k = Math.min(1, (frame - s.at) / 14);
            const e = 1 - Math.pow(1 - k, 3);
            return (
              <div key={i} style={{display: 'flex', flexDirection: 'column', transform: `translateY(${(1 - e) * 14}px)`, opacity: 0.35 + 0.65 * e}}>
                <Message m={s.m} />
              </div>
            );
          })}
        </div>
        <div style={{position: 'absolute', left: 34, bottom: 34}}>
          <Composer text={composer} full={composerFull} caret={caret} sent={sent} width={chatW - 68} />
        </div>
      </div>
      {pane && paneOpen > 0 && (
        <div style={{position: 'absolute', left: PANE_X, top: 0, width: PANE_W, height: H, borderLeft: `1px solid ${LINE}`, background: PAPER, transform: `translateX(${(1 - paneOpen) * PANE_W}px)`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, height: PANE_HEAD, padding: '0 26px', borderBottom: `1px solid ${LINE}`, fontSize: 24, color: INK}}>
            <Mark size={30} ink={INK} />
            <span>{BRAND.name}</span>
            <span style={{color: MUTED}}>· {pane.label}</span>
            <div style={{marginLeft: 'auto', display: 'flex', gap: 18}}>
              <Ico d={I.pin} size={18} />
              <Ico d={I.expand} size={18} />
              <Ico d={I.x} size={18} />
            </div>
          </div>
          <div style={{padding: '18px 0 0'}}>
            <CaptureLayer slug={pane.slug} step={pane.step} width={PANE_W} />
          </div>
        </div>
      )}
    </div>
  );
};
