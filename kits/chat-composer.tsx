// chat-composer.tsx: ChatComposer, a neutral chat app panel: a prompt types into the composer, the send button presses,
// the prompt lands as a user bubble, then response rows arrive (tool rows tick done, a reply paragraph). Frame-driven.
// Props: prompt, typeAt [start, end] (speed solved to fill it), sendAt, rows, width, height, placeholder, palette, font.
// Card: chat-composer-send. Generic on purpose: no vendor marks; pass your own `avatar` node if the brand allows one.
import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const settle = Easing.out(Easing.cubic);

export type ChatRow = { at: number; kind: 'tool' | 'reply' | 'status'; text: string; doneAt?: number };
export const CHAT_PALETTE = { bg: '#ffffff', text: '#151515', dim: '#6e6e6e', line: '#e2e2e2', bubble: '#f1f1f1', field: '#ffffff', send: '#151515', sendInk: '#ffffff' };

export const ChatComposer: React.FC<{
  prompt: string;
  typeAt: [number, number];
  sendAt: number;
  rows?: ChatRow[];
  width: number;
  height: number;
  placeholder?: string;
  avatar?: React.ReactNode; // drawn above the first response row
  palette?: Partial<typeof CHAT_PALETTE>;
  font?: string;
  mono?: string;
  size?: number; // body font size
}> = ({ prompt, typeAt, sendAt, rows = [], width, height, placeholder = 'Message', avatar, palette = {}, font = 'system-ui, sans-serif', mono = 'ui-monospace, Menlo, monospace', size = 30 }) => {
  const fr = useCurrentFrame();
  const P = { ...CHAT_PALETTE, ...palette };
  const pad = Math.round(size * 1.6);
  const inner = width - 2 * pad;
  const lh = 1.4;
  const body: React.CSSProperties = { fontFamily: font, fontSize: size, letterSpacing: '-0.01em', color: P.text, lineHeight: lh };

  // typing: the whole prompt is laid out from the start (untyped part hidden), so words never hop lines
  const [t0, t1] = typeAt;
  const n = Math.round(interpolate(fr, [t0, t1], [0, prompt.length], clamp));
  const sent = fr >= sendAt;
  const typing = fr >= t0 && !sent;
  const caretOn = typing && (n < prompt.length || Math.floor(fr / 15) % 2 === 0);
  const press = interpolate(fr, [sendAt - 3, sendAt, sendAt + 6], [0, 1, 0], clamp);

  // arrivals rise 12 px into place; content is never held at opacity 0 once it exists
  const rise = (at: number): React.CSSProperties => ({ transform: `translateY(${interpolate(fr, [at, at + 8], [12, 0], { ...clamp, easing: settle })}px)` });
  const tick = (at: number) => (
    <svg width={size} height={size} viewBox="0 0 34 34" style={{ opacity: fr >= at ? 1 : 0.25 }}>
      <path d="M8 17.5 L14.5 24 L26 10.5" fill="none" stroke={P.dim} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  const shown = rows.filter((r) => fr >= r.at);
  const composerH = Math.round(size * lh * 2 + pad * 0.9);

  return (
    <div style={{ position: 'relative', width, height, background: P.bg, overflow: 'hidden', ...body }}>
      {/* the conversation, from the top down */}
      <div style={{ position: 'absolute', left: pad, top: pad, width: inner, display: 'flex', flexDirection: 'column', gap: size * 0.8 }}>
        {sent && (
          <div style={{ alignSelf: 'flex-end', maxWidth: inner * 0.8, background: P.bubble, borderRadius: size * 0.6, padding: `${size * 0.5}px ${size * 0.8}px`, ...rise(sendAt) }}>{prompt}</div>
        )}
        {avatar && shown.length > 0 && <div style={rise(shown[0].at - 4)}>{avatar}</div>}
        {shown.map((r, i) => {
          if (r.kind === 'reply') return <div key={i} style={rise(r.at)}>{r.text}</div>;
          if (r.kind === 'status') return <div key={i} style={{ color: P.dim, fontSize: size * 0.85, ...rise(r.at) }}>{r.text}</div>;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: size * 0.5, height: size * 2.1, padding: `0 ${size * 0.65}px`, boxSizing: 'border-box', border: `1.5px solid ${P.line}`, borderRadius: size * 0.45, ...rise(r.at) }}>
              <span style={{ fontFamily: mono, fontSize: size * 0.85 }}>{r.text}</span>
              <span style={{ marginLeft: 'auto', display: 'flex' }}>{tick(r.doneAt ?? r.at + 8)}</span>
            </div>
          );
        })}
      </div>
      {/* composer */}
      <div style={{ position: 'absolute', left: pad, bottom: pad, width: inner, minHeight: composerH, boxSizing: 'border-box', background: P.field, border: `1.5px solid ${P.line}`, borderRadius: size * 0.75, padding: `${pad * 0.45}px ${size * 0.8}px`, paddingRight: size * 3 }}>
        {typing && n > 0 ? (
          <div>
            {prompt.slice(0, n)}
            <span style={{ position: 'relative', display: 'inline-block', width: 0 }}>
              <span style={{ position: 'absolute', left: 2, top: '-0.95em', width: 3, height: '1.1em', borderRadius: 2, background: P.text, opacity: caretOn ? 1 : 0 }} />
            </span>
            <span style={{ visibility: 'hidden' }}>{prompt.slice(n)}</span>
          </div>
        ) : (
          <div style={{ color: P.dim }}>{placeholder}</div>
        )}
        {/* send: live once there is text, dips on the press */}
        <div style={{ position: 'absolute', right: size * 0.6, bottom: size * 0.55, width: size * 1.47, height: size * 1.47, borderRadius: size * 0.4, background: P.send,
          opacity: n > 0 && fr < sendAt + 6 ? 1 : 0.35, transform: `scale(${1 - 0.12 * press})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width={size * 0.73} height={size * 0.73} viewBox="0 0 24 24">
            <path d="M12 19 V5 M5.5 11.5 L12 5 L18.5 11.5" fill="none" stroke={P.sendInk} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
};
