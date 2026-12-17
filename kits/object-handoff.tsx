// object-handoff.tsx: one dark stage where each object becomes the next. Three speed curves, word captions, a floor camera
// and Field, a floor of marks (one per person, file, vote) that the camera retreats over. Card: field-pull-back; style:
// references/styles/object-handoff.md. Frames at 60 fps, halve them for 30. No 3D library: the lens is one projection
// function, so SVG labels and the canvas stay locked together. A tilted page is CSS: perspective LENS px, rotateX(tip()).
import React, { useLayoutEffect, useRef } from 'react';
import { random, useCurrentFrame, useVideoConfig } from 'remotion';

const unit = (f: number, start: number, dur: number) => Math.min(1, Math.max(0, (f - start) / dur));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
// Arrive: fast, long settle. Travel: slow, fast, slow. Leave: slow, then gone.
// Arrive lands on exactly 1. Remotion's Easing.out(Easing.exp) ends at 0.999, so a counter would miss its number.
export const arrive = (f: number, start: number, dur = 33) => { const x = unit(f, start, dur); return x === 1 ? 1 : 1 - 2 ** (-10 * x); };
export const travel = (f: number, start: number, dur = 26) => { const x = unit(f, start, dur); return x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2; };
export const leave = (f: number, start: number, dur = 10) => unit(f, start, dur) ** 3;
// A page tipping flat: its top edge stays put (transformOrigin '50% 0'), the bottom swings to the viewer. Degrees for rotateX.
export const tip = (f: number, start: number, to = 65, dur = 22) => to * (1 - (1 - unit(f, start, dur)) ** 4);

// ---- captions: the spoken word is bold, said words go grey, the key word takes the accent and keeps it ----
export type Word = { t: string; at: number; line?: 0 | 1; key?: boolean; tint?: string }; // tint: a key word in the colour of what it names (red = lost), else the accent
export type Group = { words: Word[]; end: number; whole?: boolean }; // end = last frame on screen, then about 4 empty frames. whole: every word is there from the start (the hook on frame 0)
const ENTER = [0.35, 0.6, 0.86, 0.97, 1]; // ink, from 35% (H3)

export const WordCaptions: React.FC<{ groups: Group[]; font: string; accent: string; top: number; size?: number; ink?: string; said?: string; stage?: string; glow?: boolean }> = ({
  groups, font, accent, top, size = 104, ink = '#ffffff', said = '#8a8a8a', stage, glow, // glow: the key word and its line give off light, as a live object does. stage = background colour: opens a gap in the underline around g, y and p
}) => {
  const f = useCurrentFrame();
  const g = groups.find((x) => f >= x.words[0].at && f <= x.end);
  if (!g) return null;
  const spoken = g.words.filter((w) => f >= w.at);
  const shown = g.whole ? g.words : spoken;
  const fade = Math.min(1, 0.35 + 0.65 * Math.max(0, (g.end - f) / 8)); // the group dims before it goes
  return (
    <div style={{ position: 'absolute', top, width: '100%', textAlign: 'center', whiteSpace: 'pre', fontFamily: font, fontSize: size, lineHeight: 1.1, letterSpacing: '-0.01em', opacity: fade }}>
      {[0, 1].map((line) => (
        <div key={line} style={{ height: '1.1em' }}>
          {shown.filter((w) => (w.line ?? 0) === line).map((w, i) => {
            const t = f - w.at;
            const q = g.whole ? 1 : ENTER[Math.min(t, 4)];
            const key = w.key ? arrive(f, w.at + 4, 14) : 0;
            const tint = w.tint ?? accent;
            const loud = t >= 0 && (w.key || w === spoken[spoken.length - 1]);
            return (
              <React.Fragment key={w.at}>
                {i ? ' ' : ''}
                <span style={{ position: 'relative', display: 'inline-block', opacity: q, fontWeight: loud ? 700 : 400, textShadow: glow && key > 0 ? `0 0 ${0.12 * key}em ${tint}88, 0 0 ${0.42 * key}em ${tint}55` : undefined, color: key ? `color-mix(in srgb, ${tint} ${key * 100}%, ${ink})` : loud ? ink : said,
                  filter: q < 1 ? `blur(${(1 - q) * 0.12}em)` : undefined, transform: `translateY(${(1 - q) * 0.12}em)` }}>
                  <span style={{ position: 'relative', display: 'inline-block' }}>
                    <span style={stage && key > 0 ? { position: 'relative', zIndex: 1, WebkitTextStroke: `0.1em ${stage}`, paintOrder: 'stroke' } : undefined}>{w.t.replace(/[.,]$/, '')}</span>
                    {key > 0 && <span style={{ position: 'absolute', left: 0, bottom: 0, height: '0.08em', borderRadius: '0.04em', background: tint, boxShadow: glow ? `0 0 0.14em ${tint}aa, 0 0 0.4em ${tint}55` : undefined, width: `${key * 100}%` }} />}
                  </span>{w.t.match(/[.,]$/)?.[0]}
                </span>
              </React.Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// ---- floor camera: x to the right, z away from the viewer, in steps (your own unit) ----
export const LENS = 1700; // px for a 1920 px tall frame. One lens for the whole video
export type Cam = { dist: number; pitch: number; yaw: number; x: number; z: number; y?: number }; // dist to the point (x, z) it looks at; degrees; y = screen height of that point
const RAD = Math.PI / 180;
export const project = (c: Cam, x: number, z: number, width = 1080, height = 1920) => {
  const [dx, dz, s, k] = [x - c.x, z - c.z, Math.sin(c.yaw * RAD), Math.cos(c.yaw * RAD)];
  const away = dx * s + dz * k;
  const depth = c.dist + away * Math.cos(c.pitch * RAD);
  const px = LENS / depth; // px per step here: size labels and dots with it
  return { x: width / 2 + (dx * k - dz * s) * px, y: (c.y ?? height / 2) - away * Math.sin(c.pitch * RAD) * px, px, depth };
};
// Distance moves by ratio, not by amount, so the zoom feels even from one mark to thousands. The look point follows 10 frames later.
export const pullBack = (f: number, start: number, near: Cam, far: Cam, dur = 58): Cam => {
  const t = travel(f, start, dur);
  const late = travel(f, start + 10, dur - 10);
  return {
    dist: near.dist * (far.dist / near.dist) ** t, pitch: mix(near.pitch, far.pitch, t), yaw: mix(near.yaw, far.yaw, t) - 0.05 * Math.max(0, f - start), // never parks
    x: mix(near.x, far.x, late), z: mix(near.z, far.z, late), y: mix(near.y ?? 960, far.y ?? 960, t),
  };
};

export type Mark = { x: number; z: number; len: number; roll: number }; // roll 0-1: the mark is lit while roll < share
export const fieldMarks = (lanes: number, rows: number, seed = 'field'): Mark[] =>
  Array.from({ length: lanes * rows }, (_, n) => {
    const [i, j, r] = [(n % lanes) - Math.floor(lanes / 2), Math.floor(n / lanes) - Math.floor(rows / 2), (k: string) => random(`${seed}${n}${k}`)];
    return i === 0 && j === 0 ? { x: 0, z: 0, len: 24, roll: -1 } // the one the story is about, always lit
      : { x: i * 5 + r('x') - 0.5, z: j * 43.8 + i * 0.45 + 5 * (r('z') - 0.5), len: 13 + 24 * r('l'), roll: r('s') };
  });

export const Field: React.FC<{ cam: Cam; marks: Mark[]; lit: string; dark: string; share?: number; style?: React.CSSProperties }> = ({ cam, marks, lit, dark, share = 1, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    g.setTransform(2, 0, 0, 2, 0, 0); // drawn at 2x, or thin far lines shimmer
    g.clearRect(0, 0, width, height);
    g.lineCap = 'round';
    for (const on of [false, true]) {
      g.strokeStyle = on ? lit : dark;
      for (const m of marks) {
        if (m.roll < share !== on) continue;
        const [a, b] = [project(cam, m.x, m.z, width, height), project(cam, m.x, m.z + m.len, width, height)];
        if (a.depth < 1 || b.depth < 1 || Math.max(a.x, b.x) < 0 || Math.min(a.x, b.x) > width || Math.min(a.y, b.y) > height) continue;
        g.lineWidth = Math.min(14, Math.max(1.5, a.px * 0.45));
        g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
      }
    }
  });
  // The picture is gone before the app's own buttons start.
  return <canvas ref={ref} width={width * 2} height={height * 2} style={{ position: 'absolute', inset: 0, width, height, maskImage: 'linear-gradient(#000 75%, transparent 85%)', ...style }} />;
};
