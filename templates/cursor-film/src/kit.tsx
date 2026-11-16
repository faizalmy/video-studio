import React from 'react';
import {Img, staticFile} from 'remotion';
import {clamp01, ease, FAINT, LINE, PAPER} from './timing';

// eased piecewise value: keys [frame, value][] (frames ascending)
export const kv = (f: number, keys: [number, number][]) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, v1] = keys[i];
    const [f0, v0] = keys[i - 1];
    if (f <= f1) return v0 + (v1 - v0) * ease(clamp01((f - f0) / Math.max(1, f1 - f0)));
  }
  return keys[keys.length - 1][1];
};

// eased path: keys [frame, x, y][]
export const kp = (f: number, keys: [number, number, number][]) => ({
  x: kv(f, keys.map(([k, x]) => [k, x] as [number, number])),
  y: kv(f, keys.map(([k, , y]) => [k, y] as [number, number])),
});

export type Rect = {x: number; y: number; w: number; h: number};
export const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  w: a.w + (b.w - a.w) * t,
  h: a.h + (b.h - a.h) * t,
});

// thumbnails are 3:2. Each one is a small drawn stand-in for an item's preview image (swap for your own previews:
// public/thumbs/<slug>.webp and the Img line below); the variant is picked from the slug, so it never changes.
export const CENTER_THUMB: Rect = {x: 540 - 380, y: 960 - 253, w: 760, h: 507}; // centred on the 1080x1920 frame
const USE_IMAGES = false;

const variant = (slug: string) => [...slug].reduce((a, c) => a + c.charCodeAt(0), 0) % 4;
const Mini: React.FC<{slug: string}> = ({slug}) => {
  const v = variant(slug);
  const bar = (w: number | string, h = 10, c: string = LINE) => <div style={{width: w, height: h, borderRadius: h / 2, background: c}} />;
  const box: React.CSSProperties = {border: `2px solid ${LINE}`, borderRadius: 14, boxSizing: 'border-box'};
  return (
    <div style={{position: 'absolute', inset: 0, padding: 40, display: 'flex', flexDirection: 'column', gap: 26, background: PAPER}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16}}>{bar(180, 18, FAINT)}<div style={{marginLeft: 'auto'}}>{bar(90, 34)}</div></div>
      {v === 0 && Array.from({length: 7}, (_, i) => <div key={i} style={{display: 'flex', gap: 30, alignItems: 'center'}}>{bar(40, 40)}{bar(220 + ((i * 47) % 160))}<div style={{marginLeft: 'auto'}}>{bar(110)}</div></div>)}
      {v === 1 && <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 22, flex: 1}}>{Array.from({length: 6}, (_, i) => <div key={i} style={{...box, padding: 22, display: 'flex', flexDirection: 'column', gap: 16}}>{bar('60%', 12, FAINT)}{bar('40%', 28)}</div>)}</div>}
      {v === 2 && <div style={{...box, flex: 1, display: 'flex', alignItems: 'flex-end', gap: 26, padding: 34}}>{Array.from({length: 10}, (_, i) => <div key={i} style={{flex: 1, height: `${30 + ((i * 37) % 60)}%`, borderRadius: 8, background: i === 6 ? FAINT : LINE}} />)}</div>}
      {v === 3 && <div style={{display: 'flex', gap: 22, flex: 1}}>{[4, 2, 3, 1].map((n, c) => <div key={c} style={{...box, flex: 1, padding: 18, display: 'flex', flexDirection: 'column', gap: 16}}>{bar('50%', 12, FAINT)}{Array.from({length: n}, (_, i) => <div key={i} style={{...box, height: 74}} />)}</div>)}</div>}
    </div>
  );
};

export const Thumb: React.FC<{slug: string; r: Rect; opacity?: number; rot?: number}> = ({slug, r, opacity = 1, rot = 0}) => (
  <div
    style={{
      position: 'absolute',
      left: r.x,
      top: r.y,
      width: r.w,
      height: r.h,
      borderRadius: Math.max(8, r.w * 0.035),
      overflow: 'hidden',
      background: PAPER,
      border: `1px solid ${LINE}`,
      boxShadow: '0 2px 6px rgba(10,10,10,0.06)',
      opacity,
      transform: `rotate(${rot}deg)`,
    }}
  >
    {USE_IMAGES ? (
      <Img src={staticFile(`thumbs/${slug}.webp`)} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />
    ) : (
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 720, transform: `scale(${r.w / 1080})`, transformOrigin: '0 0'}}>
        <Mini slug={slug} />
      </div>
    )}
  </div>
);

// small neutral burst for a press: strokes, rings and squares flying out and fading over ~30 frames
export const Burst: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => {
  if (t < 0 || t > 1) return null;
  const e = 1 - Math.pow(1 - t, 3);
  const parts = Array.from({length: 12}, (_, i) => {
    const a = (i / 12) * Math.PI * 2 + 0.3;
    const d = 30 + e * (70 + (i % 3) * 18);
    const kind = i % 3;
    const c = ['#0a0a0a', '#737373', '#a3a3a3'][i % 3];
    const style: React.CSSProperties = {
      position: 'absolute',
      left: x + Math.cos(a) * d,
      top: y + Math.sin(a) * d,
      opacity: 1 - t,
      transform: `translate(-50%, -50%) rotate(${(a * 180) / Math.PI + 90}deg)`,
    };
    if (kind === 0) return <div key={i} style={{...style, width: 3, height: 16, borderRadius: 2, background: c}} />;
    if (kind === 1) return <div key={i} style={{...style, width: 11, height: 11, borderRadius: 6, border: `2px solid ${c}`}} />;
    return <div key={i} style={{...style, width: 9, height: 9, borderRadius: 2, border: `2px solid ${c}`}} />;
  });
  return <>{parts}</>;
};
