// A UI subject under a design-tool inspection (the pointer leads, the camera follows 2f later). One stop per tour
// layer, each a click. The selection glides from layer to layer on measured geometry (public/cap/inspect.json, read
// from the live page by scripts/capture.py), never retyped. Then the overlay lifts, the subject turns light and the
// camera pulls back: the clean result. With the light canvas look (capture.py --light-bg) it stays light throughout:
// the light capture on a rounded canvas over a grey page, a magenta guide, a W × H chip.
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { EASE, SpeedBlur, bezier, mix, ramp } from './lib/Polish';
import { Pointer, pressAt } from './lib/ui';
import { PlaceholderCard } from './PlaceholderCard';
import { BRAND } from './brand';
import data from '../public/cap/inspect.json';

export const CLICK = 'audio/click.mp3'; // one real switch click per stop (not shipped; silent when missing)
const FONT = BRAND.font.sans;

type Rect = { x: number; y: number; w: number; h: number };
type Layer = {
  name: string; box: Rect; pad: { t: number; r: number; b: number; l: number };
  children: (Rect & { radius: string })[]; gaps: (Rect & { value: number })[]; offsets: { y: number; value: number }[];
  vertical: boolean; border?: number; sizing: { mode: string; width: number };
};

export const FPS = 30;
const M = data.margin;
const WORLD = { w: data.stage.w + 2 * M, h: data.stage.h + 2 * M };
// (the stops are the tour, in the order the page measured it)
const STOPS = Object.keys(data.targets);
// (every layer moved into world px: the capture carries M of page round the card)
const LAYERS: Layer[] = STOPS.map((k) => {
  const t = (data.targets as unknown as Record<string, Layer>)[k];
  const sh = <T extends { x?: number; y: number }>(r: T) => ({ ...r, ...(r.x === undefined ? {} : { x: r.x + M }), y: r.y + M });
  return { ...t, box: sh(t.box), children: t.children.map(sh), gaps: t.gaps.map(sh), offsets: t.offsets.map(sh) } as Layer;
});

const LIGHT = (data as { look?: string }).look === 'light';
// the sample geometry ships without captures: draw the placeholder card from it until capture.py writes real ones
const PLACEHOLDER = (data as { placeholder?: boolean }).placeholder === true;
// the design tool's own selection blue; RED is the gaps, guide and offsets (magenta in the light canvas look)
const BLUE = '#0D99FF', RED = LIGHT ? '#E2248F' : '#F24822';
const PAGE = '#ececea', CANVAS_R = 28;
const LEG0 = 24, LEG = 52, FLY = 20;
const legStart = (k: number) => LEG0 + k * LEG;
const clickAt = (k: number) => legStart(k) + 22;
const END = legStart(STOPS.length) + 8;
export const DURATION = END + 70;
const CAM_EASE = bezier(0.55, 0, 0.18, 1);

// SFX: one table, each line pinned to its picture. A real switch click, pinned 2f early so it lands 1f before the
// press bottoms out (the AAC encode adds ~1.3f); for a source peaking at 1.4, 0.42 lands it near -5dB.
const SFX = STOPS.map((s, k) => ({ from: clickAt(k) - 2, src: CLICK, volume: 0.42, dur: 12, what: `click: select ${s}` }));

const OVERVIEW = { x: WORLD.w / 2, y: WORLD.h / 2, s: Math.min((0.87 * 1080) / WORLD.h, (0.8 * 1920) / WORLD.w) };
// close-ups: the layer centred, as large as it fits with room for its labels
const CAMS = LAYERS.map((l) => ({
  x: l.box.x + l.box.w / 2, y: l.box.y + l.box.h / 2 + 4,
  s: Math.min(2.9, (0.78 * 1080) / (l.box.h + 70), (0.72 * 1920) / (l.box.w + 90)),
}));
// where the pointer rests on each layer: low and right of centre, on its bottom padding when it has one
const AIMS = LAYERS.map((l) => ({ x: l.box.x + l.box.w * 0.62, y: l.pad.b > 6 ? l.box.y + l.box.h - l.pad.b / 2 : l.box.y + l.box.h * 0.58 }));

const camAt = (f: number) => {
  let { x, y, s } = OVERVIEW;
  for (let k = 0; k < STOPS.length; k++) {
    const u = ramp(f, legStart(k) + 2, FLY, CAM_EASE);
    const to = CAMS[k];
    x = mix(x, to.x, u); y = mix(y, to.y, u); s = mix(s, to.s, u);
    if (k > 0 && u > 0 && u < 1) s *= 1 - 0.06 * Math.sin(Math.PI * u);
  }
  const b = ramp(f, END + 10, 26, EASE.smooth);
  x = mix(x, OVERVIEW.x, b); y = mix(y, OVERVIEW.y, b); s = mix(s, OVERVIEW.s, b);
  return { x, y, s: s * (1 + 0.012 * ramp(f, END + 36, 34, EASE.smooth)) };
};

const pointerAt = (f: number) => {
  let x = WORLD.w * 0.86, y = WORLD.h * 0.96;
  for (let k = 0; k < STOPS.length; k++) {
    const u = ramp(f, legStart(k), 16, EASE.swift);
    const to = AIMS[k], dx = to.x - x, dy = to.y - y, len = Math.max(1, Math.hypot(dx, dy));
    const bow = Math.sin(Math.PI * u) * Math.min(40, len * 0.12);
    const nx = mix(x, to.x, u) + (-dy / len) * bow, ny = mix(y, to.y, u) + (dx / len) * bow;
    x = nx; y = ny;
  }
  return { x, y };
};

const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), w: mix(a.w, b.w, t), h: mix(a.h, b.h, t) });
const hatch = (c: string) => `repeating-linear-gradient(-45deg, ${c}99 0 1px, transparent 1px 6px), ${c}14`;

const Label: React.FC<{ x: number; y: number; color: string; anchor?: 'center' | 'end'; children: React.ReactNode }> = ({ x, y, color, anchor = 'center', children }) => (
  <div style={{
    position: 'absolute', left: x, top: y, transform: anchor === 'end' ? 'translate(-100%, -50%)' : 'translate(-50%, -50%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', height: 18, minWidth: 18, padding: '0 5px', borderRadius: 4,
    background: color, color: '#fff', font: `500 11px/1 ${FONT}`, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap',
  }}>{children}</div>
);

const LayoutMark: React.FC<{ vertical: boolean }> = ({ vertical }) => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" style={{ transform: vertical ? undefined : 'rotate(-90deg)' }}>
    <rect x="1.6" y="1.6" width="8.8" height="3.4" rx="1" />
    <path d="M1.6 8.2h5.6M1.6 10.4h3.4" />
  </svg>
);

// The overlay in world px: frame, handles, name and sizing follow the gliding box; the measurements (padding values,
// child outlines, gaps, offsets) belong to the layer just picked and fade in once the box has landed.
const Overlay: React.FC<{ box: Rect; pad: Layer['pad']; l: Layer; detail: number; guideH: number }> = ({ box, pad, l, detail, guideH }) => {
  const sides: Rect[] = [
    { x: box.x, y: box.y, w: box.w, h: pad.t }, { x: box.x, y: box.y + box.h - pad.b, w: box.w, h: pad.b },
    { x: box.x, y: box.y + pad.t, w: pad.l, h: box.h - pad.t - pad.b }, { x: box.x + box.w - pad.r, y: box.y + pad.t, w: pad.r, h: box.h - pad.t - pad.b },
  ];
  const at = (r: Rect): React.CSSProperties => ({ position: 'absolute', left: r.x, top: r.y, width: Math.max(0, r.w), height: Math.max(0, r.h) });
  const guideX = box.x + pad.l + (l.border ?? 0);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: guideX, top: M - 12, height: guideH, borderLeft: `1px dashed ${RED}` }} />
      {sides.map((r, i) => r.w > 0.5 && r.h > 0.5 && <div key={i} style={{ ...at(r), background: hatch(BLUE) }} />)}
      <div style={{ opacity: detail }}>
        {l.gaps.map((g, i) => g.value > 0.5 && <div key={i} style={{ ...at(g), background: hatch(RED) }} />)}
        {l.children.map((k, i) => <div key={i} style={{ ...at(k), border: `1px dashed ${BLUE}`, borderRadius: k.radius, boxSizing: 'border-box' }} />)}
      </div>
      <div style={{ ...at(box), border: `1.5px solid ${BLUE}`, boxSizing: 'border-box' }} />
      {[[box.x, box.y], [box.x + box.w, box.y], [box.x, box.y + box.h], [box.x + box.w, box.y + box.h]].map(([x, y], i) => (
        <div key={i} style={{ position: 'absolute', left: x - 3.5, top: y - 3.5, width: 7, height: 7, background: '#fff', border: `1.5px solid ${BLUE}`, boxSizing: 'border-box' }} />
      ))}
      <div style={{ opacity: detail }}>
        {pad.t > 0.5 && <Label x={box.x + box.w * 0.75} y={box.y + pad.t / 2} color={BLUE}>{l.pad.t}</Label>}
        {pad.b > 0.5 && <Label x={box.x + box.w * 0.75} y={box.y + box.h - pad.b / 2} color={BLUE}>{l.pad.b}</Label>}
        {pad.l > 0.5 && <Label x={box.x + pad.l / 2} y={box.y + box.h / 2} color={BLUE}>{l.pad.l}</Label>}
        {pad.r > 0.5 && pad.r !== pad.l && <Label x={box.x + box.w - pad.r / 2} y={box.y + box.h / 2} color={BLUE}>{l.pad.r}</Label>}
        {l.gaps.map((g, i) => g.value > 0.5 && <Label key={i} x={g.x + g.w * 0.75} y={g.y + g.h / 2} color={RED}>{g.value}</Label>)}
        {l.offsets.map((o, i) => <Label key={i} x={guideX - 10} y={o.y} color={RED} anchor="end">{o.value}</Label>)}
      </div>
      <div style={{
        position: 'absolute', left: box.x - 1, top: box.y - 6, transform: 'translateY(-100%)', display: 'flex', alignItems: 'center', gap: 5,
        height: 20, padding: '0 7px 0 6px', borderRadius: 4, background: BLUE, color: '#fff', font: `500 11.5px/1 ${FONT}`, whiteSpace: 'nowrap',
      }}><LayoutMark vertical={l.vertical} />{l.name}</div>
      <div style={{
        position: 'absolute', left: box.x + box.w / 2, top: box.y + box.h + 8, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 4,
        height: 20, padding: '0 7px', borderRadius: 4, background: BLUE, color: '#fff', font: `500 11.5px/1 ${FONT}`, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap',
      }}>{LIGHT ? `${Math.round(box.w)} × ${Math.round(box.h)}` : <><span style={{ opacity: 0.7 }}>W</span>{l.sizing.mode} {Math.round(box.w)}px</>}</div>
    </div>
  );
};

export const Inspect: React.FC<{ audio?: string[] }> = ({ audio = [] }) => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const scr = (ff: number) => { const c = camAt(ff); return { x: 960 - c.x * c.s, y: 540 - c.y * c.s }; };
  const va = scr(f + 0.5), vb = scr(f - 0.5);

  // which layer is selected, and how far the box has glided from the last one
  let k = -1;
  for (let i = 0; i < STOPS.length; i++) if (f >= clickAt(i)) k = i;
  const glide = k > 0 ? ramp(f, clickAt(k), 12, EASE.smooth) : 1;
  const l = LAYERS[Math.max(0, k)], prev = LAYERS[Math.max(0, k - 1)];
  const box = lerpRect(prev.box, l.box, glide);
  const pad = { t: mix(prev.pad.t, l.pad.t, glide), r: mix(prev.pad.r, l.pad.r, glide), b: mix(prev.pad.b, l.pad.b, glide), l: mix(prev.pad.l, l.pad.l, glide) };
  const detail = k < 0 ? 0 : ramp(f, clickAt(k) + (k > 0 ? 9 : 2), 6, EASE.out);
  // the end: overlay lifts, the card turns light, the pointer leaves
  const lift = ramp(f, END, 8, EASE.out);
  const light = LIGHT ? 0 : ramp(f, END + 6, 14, EASE.smooth);
  const overlayOp = (k < 0 ? 0 : ramp(f, clickAt(0), 5, EASE.out)) * (1 - lift);

  const p = pointerAt(f);
  const px = 960 + (p.x - cam.x) * cam.s, py = 540 + (p.y - cam.y) * cam.s;
  let press = 0, ripple = -1;
  for (let i = 0; i < STOPS.length; i++) {
    press = Math.max(press, pressAt(f, clickAt(i)));
    // the click ripple: one 80px ring, 18f, scale 0.3 to 1.5, in the selection's blue
    const pf = f - clickAt(i);
    if (pf >= 0 && pf < 18) ripple = pf / 18;
  }

  const camera: React.CSSProperties = {
    position: 'absolute', left: 0, top: 0, width: WORLD.w, height: WORLD.h, transformOrigin: '0 0',
    transform: `translate(${(960 - cam.x * cam.s).toFixed(2)}px, ${(540 - cam.y * cam.s).toFixed(2)}px) scale(${cam.s.toFixed(5)})`,
  };
  // (light look: the capture's margin is painted the canvas colour, so the rounded image is the canvas on the grey page)
  const card = (theme: 'dark' | 'light') => PLACEHOLDER
    ? <PlaceholderCard theme={theme} world={WORLD} stage={{ x: M, y: M, w: data.stage.w, h: data.stage.h }} layers={LAYERS} bg={data.bg[theme]} radius={LIGHT ? CANVAS_R : 0} />
    : <Img pauseWhenLoading src={staticFile(`cap/card-${theme}.png`)} style={{ position: 'absolute', inset: 0, width: WORLD.w, height: WORLD.h, borderRadius: LIGHT ? CANVAS_R : 0 }} />;
  // Two whole scenes, each with its own background: the light one fades in over the dark one as a single layer, so
  // the capture's edge can never show against a background blended separately.
  return (
    <AbsoluteFill style={{ background: LIGHT ? PAGE : data.bg.dark, overflow: 'hidden' }}>
      <SpeedBlur vx={va.x - vb.x} vy={va.y - vb.y} amount={0.07} max={6}>
        <AbsoluteFill>
          <div style={camera}>
            {card(LIGHT ? 'light' : 'dark')}
            {overlayOp > 0 && <div style={{ position: 'absolute', inset: 0, opacity: overlayOp }}>
              <Overlay box={box} pad={pad} l={l} detail={detail} guideH={data.stage.h + 24} />
            </div>}
          </div>
        </AbsoluteFill>
        {light > 0 && <AbsoluteFill style={{ background: data.bg.light, opacity: light }}>
          <div style={camera}>{card('light')}</div>
        </AbsoluteFill>}
      </SpeedBlur>
      {ripple >= 0 && (
        <div style={{
          position: 'absolute', left: px - 40, top: py - 40, width: 80, height: 80, borderRadius: 40, boxSizing: 'border-box',
          border: `3px solid rgba(13,153,255,${((1 - ripple) * 0.9).toFixed(3)})`, background: `rgba(13,153,255,${((1 - ripple) * 0.12).toFixed(3)})`,
          transform: `scale(${(0.3 + EASE.out(ripple) * 1.2).toFixed(3)})`, zIndex: 19,
        }} />
      )}
      {audio.includes(CLICK) && SFX.map((s) => <Sequence key={s.from} from={s.from} durationInFrames={s.dur}><Audio src={staticFile(s.src)} volume={s.volume} /></Sequence>)}
      <Pointer x={px} y={py} press={press} scale={1.5} opacity={ramp(f, 4, 8, EASE.out) * (1 - ramp(f, END + 2, 10, EASE.out))} />
    </AbsoluteFill>
  );
};
