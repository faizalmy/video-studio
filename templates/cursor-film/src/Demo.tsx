import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {App, COMPOSER, composerTextW, FH, FW, H, Msg, PANE_W, PANE_X, paneToApp, Shown, SIDEBAR, W, wrapPrompt} from './App';
import {pointerAt, Slug, stepAt, steps} from './Capture';
import {Dot} from './Dot';
import {CENTER_THUMB, kp, lerpRect, Rect, Thumb} from './kit';
import {BRAND} from './brand';
import {b, ease, clamp01, BG, LINE, PAPER, WASH} from './timing';

// One demo, from the thumbnail growing into the app window to the window shrinking back into the thumbnail.
// The window is the desktop layout (chat left, preview pane right); the vertical frame shows one column at a time:
// the chat while the dot types and sends, then the camera pans right onto the pane where the dot works the block.
export type DemoProps = {
  dur: number;
  slug: Slug;
  prompt: string;
  reply: string;
  statuses?: string[];
  history?: Msg[]; // earlier turns of the same chat, already on screen
  zoom?: number; // pane push while the pointer works: short UIs push in further to fill the tall frame
};

const G = b(3); // grow-in
const OUT = b(2); // shrink-out
const CPS = 2.6; // frames per typed character
const TEXT_X = COMPOSER.x + 26;
const FULL: Rect = {x: 0, y: 0, w: FW, h: FH};
// camera views, in app coordinates: [centre x, centre y, scale]
export const CHAT_VIEW: [number, number, number] = [(SIDEBAR + PANE_X) / 2 - 40, H / 2, FW / (PANE_X - SIDEBAR + 300)];
export const PANE_VIEW: [number, number, number] = [PANE_X + PANE_W / 2, H / 2, FW / PANE_W];
// pane view that leans toward the pointer: a slight push, x and y drifting with the pointer's smoothed position
export const paneFollow = (slug: Slug, local: number, rate: number, sc = 1.6): [number, number, number] => {
  let x = 0;
  let y = 0;
  const n = 9;
  for (let i = 0; i < n; i++) {
    const p = paneToApp(pointerAt(slug, Math.max(0, local - 20 + i * 8), rate));
    x += p.x;
    y += p.y;
  }
  const hw = FW / (2 * sc);
  const hh = FH / (2 * sc);
  return [Math.max(PANE_X + hw, Math.min(W - hw, x / n)), Math.max(hh, Math.min(H - hh, y / n)), sc];
};

export const Demo: React.FC<DemoProps> = ({dur, slug, prompt, reply, statuses = [], history = [], zoom = 1.6}) => {
  const f = useCurrentFrame();
  const typeAt = G + b(1);
  const typed = Math.max(0, Math.min(prompt.length, Math.floor((f - typeAt) / CPS)));
  const typeEnd = typeAt + prompt.length * CPS;
  const send = typeEnd + b(1); // press on send
  const st = statuses.length;
  const tools = send + b(1);
  const widget = tools + b(1) + st * b(1);
  const answer = widget + b(1);
  const play = answer + b(1); // capture starts
  const exit = dur - OUT;
  const rate = steps(slug) / Math.max(60, exit - b(0.5) - play);
  const local = f - play;

  const messages: Shown[] = [
    ...history.map((m): Shown => ({m, at: -999})),
    {m: {kind: 'user', text: prompt}, at: send + 4},
    {m: {kind: 'tools', text: 'Used 2 tools'}, at: tools},
    ...statuses.map((s, i): Shown => ({m: {kind: 'status', text: s, time: ''} as Msg, at: tools + b(1) * (i + 1)})),
    {m: {kind: 'widget', text: `${BRAND.name}  ${slug}`}, at: widget},
    {m: {kind: 'reply', text: reply}, at: answer},
  ];
  // live timers on the status lines
  messages.forEach((s) => {
    if (s.m.kind === 'status') {
      const secs = Math.max(0, Math.round(((f - s.at) / 60) * 9));
      (s.m as {time: string}).time = secs >= 60 ? `${Math.floor(secs / 60)}m ${secs % 60}s` : `${secs}s`;
    }
  });

  // camera: chat column, a push onto the composer that follows the caret, back to the chat for the answer,
  // then a pan right onto the pane, leaning toward the pointer while the block is worked
  // the whole composer (it wraps to two lines) fills the frame width, held above the Shorts overlay at screen y ~1340
  const tz = FW / (COMPOSER.w + 56);
  const typeY = COMPOSER.cy - (1340 - FH / 2) / tz;
  const caretCx = (_s: string) => COMPOSER.x + COMPOSER.w / 2;
  const cam = (g: number): [number, number, number] => {
    const lerp3 = (a: [number, number, number], c: [number, number, number], t: number): [number, number, number] => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t];
    const typeStart: [number, number, number] = [caretCx(''), typeY, tz];
    const typeLive: [number, number, number] = [caretCx(prompt.slice(0, Math.max(0, Math.min(prompt.length, Math.floor((g - typeAt) / CPS))))), typeY, tz];
    const typeDone: [number, number, number] = [caretCx(prompt), typeY, tz];
    if (g < typeAt - 6) return lerp3(CHAT_VIEW, typeStart, ease(clamp01((g - G) / (typeAt - 6 - G))));
    if (g <= typeEnd) return typeLive;
    if (g < send + 6) return typeDone;
    if (g < tools + b(1)) return lerp3(typeDone, CHAT_VIEW, ease(clamp01((g - send - 6) / (tools + b(1) - send - 6))));
    if (g < widget) return CHAT_VIEW;
    if (g < play) return lerp3(CHAT_VIEW, PANE_VIEW, ease(clamp01((g - widget) / (play - widget))));
    const follow = paneFollow(slug, Math.min(g - play, exit - play), rate, zoom);
    const inK = ease(clamp01((g - play) / b(1)));
    const outK = ease(clamp01((g - (exit - b(1))) / b(1)));
    return lerp3(lerp3(PANE_VIEW, follow, inK), PANE_VIEW, outK);
  };
  const [cx, cy, sc0] = cam(f);
  const sc = sc0 + 0.003 * Math.sin(f / 41);

  // the window: grows out of the centred thumbnail, then shrinks back into it
  const gIn = ease(clamp01(f / G));
  const gOut = ease(clamp01((f - exit) / OUT));
  const rect = f < exit ? lerpRect(CENTER_THUMB, FULL, gIn) : lerpRect(FULL, CENTER_THUMB, gOut);
  const thumbOp = f < exit ? 1 - clamp01((f - G * 0.25) / (G * 0.5)) : clamp01((gOut - 0.35) / 0.5);
  const fScale = rect.w / FW;
  const radius = 28 * (1 - Math.min(gIn, 1 - gOut));

  // the dot, in app coordinates
  const capStart = paneToApp(pointerAt(slug, 0, rate));
  const caretPos = {x: TEXT_X, y: COMPOSER.cy};
  const centre = {x: CHAT_VIEW[0], y: H / 2};
  let dot = kp(f, [
    [0, centre.x, centre.y],
    [G, centre.x, centre.y],
    [typeAt - 4, caretPos.x, caretPos.y],
    [typeEnd + 4, caretPos.x + composerTextW(wrapPrompt(prompt).slice(-1)[0]) + 14, caretPos.y], // + 14: where the caret was, clear of the last glyph
    [send - 2, COMPOSER.send.x, COMPOSER.send.y],
    [answer, PANE_X - 120, H / 2 + 200],
    [play, capStart.x, capStart.y],
  ]);
  if (f >= play && f < exit) dot = paneToApp(pointerAt(slug, local, rate));
  const pEnd = paneToApp(pointerAt(slug, exit - play, rate));
  if (f >= exit) dot = pEnd;
  const prevApp = (() => {
    const g = f - 1;
    if (g >= play && g < exit) return paneToApp(pointerAt(slug, g - play, rate));
    return dot;
  })();
  const caret = f >= typeAt - 4 && f < typeEnd + 4;
  const pressing = Math.abs(f - send) < 5 || (f >= play && f < exit && pointerAt(slug, local, rate).press === 1);
  const sendRing = (f - send) / 26;
  // app coordinates to the screen: camera into the frame, then the frame into the growing window
  const offY = rect.y + (rect.h - FH * fScale) / 2;
  const toScr = (p: {x: number; y: number}, c = [cx, cy, sc]) => ({x: rect.x + (FW / 2 - c[0] * c[2] + p.x * c[2]) * fScale, y: offY + (FH / 2 - c[1] * c[2] + p.y * c[2]) * fScale});
  // on the shrink-out the dot glides to the frame centre, where the next scene picks it up
  const home = (g: number, p: {x: number; y: number}) => {
    const k = ease(clamp01((g - exit) / (dur - 1 - exit)));
    return {x: p.x + (FW / 2 - p.x) * k, y: p.y + (FH / 2 - p.y) * k};
  };
  const scr = f >= exit ? home(f, toScr(pEnd)) : toScr(dot);
  const [pcx, pcy, psc] = cam(f - 1);
  const scrPrev = f >= exit ? home(f - 1, toScr(pEnd, [pcx, pcy, psc])) : toScr(prevApp, [pcx, pcy, psc]);

  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: rect.x, top: rect.y, width: rect.w, height: rect.h, overflow: 'hidden', borderRadius: radius, border: radius > 1 ? '1px solid #e5e5e5' : 'none', background: BG}}>
        <div style={{position: 'absolute', left: 0, top: (rect.h - FH * fScale) / 2, width: FW, height: FH, transform: `scale(${fScale})`, transformOrigin: '0 0'}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${FW / 2 - cx * sc}px, ${FH / 2 - cy * sc}px) scale(${sc})`}}>
            {/* app canvas continued below the window bottom, seen while the camera holds the composer above the overlay */}
            <div style={{position: 'absolute', left: 0, top: H, width: W, height: 700, background: PAPER}}>
              <div style={{width: SIDEBAR, height: '100%', background: WASH, borderRight: `1px solid ${LINE}`, boxSizing: 'border-box'}} />
            </div>
            <App
              frame={f}
              title="New page"
              messages={messages}
              composer={f < send + 4 ? prompt.slice(0, typed) : ''}
              composerFull={prompt}
              caret={caret}
              sent={f >= send + 4}
              paneOpen={ease(clamp01((f - widget) / b(1)))}
              pane={{slug, step: f < play ? 0 : stepAt(slug, local, rate), label: 'Preview'}}
            />
          </div>
        </div>
        {thumbOp > 0.01 && <Thumb slug={slug} r={{x: 0, y: 0, w: rect.w, h: rect.h}} opacity={thumbOp} />}
      </div>
      {!caret && (
        <Dot x={scr.x} y={scr.y} size={30} vx={scr.x - scrPrev.x} vy={scr.y - scrPrev.y} pose={pressing ? 'press' : 'rest'} ring={sendRing >= 0 && sendRing <= 1 ? sendRing : -1} />
      )}
    </AbsoluteFill>
  );
};
