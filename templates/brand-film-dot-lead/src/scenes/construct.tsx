import React from 'react';
import { BRAND } from '../brand';
import { BAR_BOT, BAR_CX, BAR_D, BAR_LINE, BAR_STROKE, BAR_TOP, DOT, MARK_C, Mark, RING_D, VB, barPoint } from '../Mark';
import { CX, CY, DIM, DIM_DRAW, Dim, Disc, Flight, H, INK, Lead, NODES, P, PAPER, RING_NODES, RING_SIZE, Stage, Txt, W, b, calm, clamp01, mix, ramp, useCurrentFrame } from '../lib';

/* construct, 9 beats. The mark drawn from its own numbers: every line here comes from Mark.tsx's geometry, none is decoration.
   Flat only. It resolves to the solid mark within a beat. */
const F = BRAND.mark.frame, BAR = BRAND.mark.bar;
const BAR_B = BAR.y + BAR.h, BAR_R = BAR.x + BAR.w;
const fx = (v: number) => v.toFixed(3), xy = (p: P) => `${fx(p[0])}, ${fx(p[1])}`;
export const GUIDE_X = [0, F.t, BAR.x, BAR_R, DOT.cx - DOT.r, DOT.cx + DOT.r, 100 - F.t, 100];
export const GUIDE_Y = [0, F.t, BAR.y, DOT.cy - DOT.r, DOT.cy + DOT.r, BAR_B, 100 - F.t, 100];
export const CIRCLES: [number, number, number][] = [
  [F.r, F.r, F.r], [100 - F.r, F.r, F.r], [F.r, 100 - F.r, F.r], [100 - F.r, 100 - F.r, F.r],
  [BAR_CX, BAR_TOP, BAR.r], [BAR_CX, BAR_BOT, BAR.r], [DOT.cx, DOT.cy, DOT.r], [DOT.cx, DOT.cy, DOT.r * 2],
];
const vd = (a: P, c: P) => Math.hypot(c[0] - a[0], c[1] - a[1]);
const dim = (at: number, a: P, c: P, off?: number, out?: P) => ({ at, a, b: c, off, v: vd(a, c), out });
// dims before beat 4 show on the full mark; 4 and later show in the close-up and leave as the camera backs out
export const W_DIMS: { at: number; a: P; b: P; off?: number; v: number; out?: P }[] = [
  dim(1.6, [0, 0], [100, 0], -46),
  dim(1.9, [0, 100], [0, 0], -46),
  dim(2.7, [100 - F.t, MARK_C], [100, MARK_C], undefined, [40, 0]),
  dim(3.0, [BAR.x, BAR_B], [BAR_R, BAR_B], 40),
  dim(3.25, [BAR.x, BAR_B], [BAR.x, BAR.y], -40),
  dim(3.45, [BAR_R, DOT.cy], [DOT.cx - DOT.r, DOT.cy]),
  dim(3.65, [DOT.cx - DOT.r, DOT.cy - DOT.r], [DOT.cx + DOT.r, DOT.cy - DOT.r], -26),
  dim(3.85, [DOT.cx + DOT.r, Math.min(BAR.y, DOT.cy - DOT.r)], [DOT.cx + DOT.r, Math.max(BAR.y, DOT.cy - DOT.r)], undefined, [46, 0]),
  dim(4.2, [DOT.cx + DOT.r, DOT.cy], [100 - F.t, DOT.cy]),
  dim(4.4, [DOT.cx, DOT.cy + DOT.r], [DOT.cx, BAR_B]),
  dim(5.3, [BAR_CX, BAR_B], [BAR_CX, 100 - F.t], 70),
];
export const circlePt = (cx: number, cy: number, r: number, deg: number): P => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
const lead = (at: number, p: P, d: P, text = xy(p)) => ({ at, p, d, text });
export const W_LEADS: { at: number; p: P; d: P; text: string }[] = [
  lead(2.3, circlePt(F.r, F.r, F.r, 225), [-120, -64], `r ${fx(F.r)}`),
  lead(3.1, [DOT.cx, DOT.cy], [250, -70]),
  lead(3.3, [BAR_CX, BAR_TOP], [-190, -90], `r ${fx(BAR.r)}`),
  lead(4.0, circlePt(DOT.cx, DOT.cy, DOT.r, 40), [170, 60], `r ${fx(DOT.r)}`),
  lead(4.3, [BAR_CX, BAR_BOT], [-150, -80]),
  lead(4.7, [BAR_R, BAR_B], [150, 110]),
  lead(4.9, [BAR.x, BAR_B], [-170, 110]),
  lead(5.1, [DOT.cx + DOT.r, DOT.cy], [150, 10]),
  lead(5.5, [DOT.cx - DOT.r, DOT.cy], [-170, -30]),
];
export const Rulers: React.FC<{ sx: (x: number) => number; sy: (y: number) => number; S: number; tx: number; ty: number; t: number }> = ({ sx, sy, S, tx, ty, t }) => {
  const minor = S > 13 ? 1 : 2, major = S > 13 ? 5 : 10;
  const marks = Array.from({ length: Math.floor(100 / minor) + 1 }, (_, i) => i * minor);
  return (
    <g opacity={t}>
      <g stroke={INK} strokeWidth={1.3} strokeLinecap="round">
        {marks.map((m) => { const on = m % major === 0, x = sx(m), y = sy(m); return (
          <React.Fragment key={m}>
            {x > 60 && x < W && <line x1={x} y1={22} x2={x} y2={22 + (on ? 16 : 8) * t} opacity={on ? 0.8 : 0.35} />}
            {y > 60 && y < H && <line x1={22} y1={y} x2={22 + (on ? 16 : 8) * t} y2={y} opacity={on ? 0.8 : 0.35} />}
          </React.Fragment>
        ); })}
      </g>
      {marks.filter((m) => m % major === 0).map((m) => (
        <React.Fragment key={m}>
          {sx(m) > 70 && <Txt x={sx(m)} y={52} ink={DIM} paper={PAPER} size={15}>{m}</Txt>}
          {sy(m) > 70 && <Txt x={46} y={sy(m)} ink={DIM} paper={PAPER} size={15} anchor="start">{m}</Txt>}
        </React.Fragment>
      ))}
      <circle cx={sx(tx)} cy={22} r={5} fill={INK} />
      <circle cx={22} cy={sy(ty)} r={5} fill={INK} />
    </g>
  );
};
export const Construct: React.FC = () => {
  const f = useCurrentFrame();
  const uBase = RING_SIZE / 100;
  const zoomOut = ramp(f, b(6.6), b(7.4), calm);
  const cam = (g: number) => {
    const z = ramp(g, b(4), b(5.2), calm) * (1 - ramp(g, b(6.6), b(7.4), calm));
    const pan = ramp(g, b(5.2), b(6.6), calm); // while close, the camera travels from the bar's foot up to the dot
    const t0: P = [(BAR_CX + DOT.cx) / 2, (BAR_BOT + DOT.cy) / 2], t1: P = [DOT.cx, DOT.cy + 1.5 * DOT.r];
    return { S: uBase * mix(1, 4.4, z), tx: mix(MARK_C, mix(t0[0], t1[0], pan), z), ty: mix(MARK_C, mix(t0[1], t1[1], pan), z) };
  };
  const { S, tx, ty } = cam(f);
  const hair = 1.6 / S;
  const closeUp = clamp01(1 - zoomOut * 1.8); // close-up details leave as the camera backs out, so the full view stays readable
  const sx = (x: number) => CX + (x - tx) * S, sy = (y: number) => CY + (y - ty) * S;
  const guide = ramp(f, b(0.5), b(1.5), calm);
  const circle = ramp(f, b(1.5), b(3), calm);
  const shape = ramp(f, b(2.2), b(4), calm);
  const nodes = ramp(f, b(3.4), b(4), calm);
  // the construction leaves one layer per kick, in this order, and the solid mark arrives with the last one
  const gone = (at: number) => 1 - ramp(f, b(at), b(at + 0.5), calm);
  const keepRulers = gone(6.5), keepDims = gone(7), keepNodes = gone(7.5), keepCircles = gone(8), keepGuides = gone(8.5);
  const solid = ramp(f, b(8.5), b(9), calm);
  // the dot: centre, to the bar's top, down the bar as it draws, then across onto its own place in the mark
  const dotU = (g: number): P => {
    const top = barPoint(0), end = barPoint(1);
    if (g < b(2.2)) { const go = ramp(g, b(1.6), b(2.2), calm); return [mix(MARK_C, top[0], go), mix(MARK_C, top[1], go)]; }
    if (g < b(4)) return barPoint(ramp(g, b(2.2), b(4), calm));
    const go = ramp(g, b(4), b(4.35), calm);
    return [mix(end[0], DOT.cx, go), mix(end[1], DOT.cy, go)];
  };
  const dotAt = (g: number): P => { const c = cam(g), u = dotU(g); return [CX + (u[0] - c.tx) * c.S, CY + (u[1] - c.ty) * c.S]; };
  const dotR = mix(11 / uBase, DOT.r, ramp(f, b(4), b(4.35), calm)) * S;
  return (
    <Stage>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(${CX} ${CY}) scale(${S}) translate(${-tx} ${-ty})`} fill="none" stroke={INK} strokeWidth={hair}>
          <g opacity={0.2 * guide * keepGuides}>
            {GUIDE_X.map((x, i) => <line key={i} x1={x} x2={x} y1={50 - 400 * guide} y2={50 + 400 * guide} />)}
            {GUIDE_Y.map((y, i) => <line key={i} y1={y} y2={y} x1={MARK_C - 400 * guide} x2={MARK_C + 400 * guide} />)}
          </g>
          <g opacity={0.35 * keepCircles}>
            {CIRCLES.map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} pathLength={1} strokeDasharray={`${circle} 1`} opacity={circle > 0 ? 1 : 0} />
            ))}
          </g>
          <g opacity={1 - solid}>
          <path d={RING_D} />
          <mask id="barTrace" maskUnits="userSpaceOnUse" x={-10} y={-10} width={121} height={120}>
            <path d={BAR_LINE} fill="none" stroke="#fff" strokeWidth={BAR_STROKE + 3} strokeLinecap="round" pathLength={1} strokeDasharray={`${shape} 1`} />
          </mask>
          <path d={BAR_D} mask="url(#barTrace)" opacity={shape > 0 ? 1 : 0} />
          <circle {...DOT} pathLength={1} strokeDasharray={`${shape} 1`} opacity={shape > 0 ? 1 : 0} />
          </g>
          <g opacity={nodes * keepNodes}>
            {[...NODES.handles, ...RING_NODES.handles.slice(0, 8)].map(([a, c, e, g], i) => <line key={i} x1={a} y1={c} x2={e} y2={g} opacity={0.55} />)}
            {[...NODES.points, ...RING_NODES.points.slice(0, 8)].map(([x, y], i) => {
              const s = 6 / S;
              return <rect key={i} x={x - s / 2} y={y - s / 2} width={s} height={s} fill={PAPER} />;
            })}
          </g>
        </g>
      </svg>
      {f < b(4.35) ? <Flight trace at={dotAt} f={f} r={dotR} ink={INK} /> : <Disc x={sx(DOT.cx)} y={sy(DOT.cy)} r={dotR} />}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={keepRulers}><Rulers sx={sx} sy={sy} S={S} tx={tx} ty={ty} t={ramp(f, b(0.5), b(1.2), calm)} /></g>
        {W_DIMS.map((d, i) => {
          const a: P = [sx(d.a[0]), sy(d.a[1])], e: P = [sx(d.b[0]), sy(d.b[1])];
          return <g key={i} opacity={keepDims * (d.at >= 4 ? closeUp : 1)}><Dim a={a} b={e} off={d.off} value={d.v} t={ramp(f, b(d.at), b(d.at) + DIM_DRAW, calm)} ink={INK} paper={PAPER} labelAt={d.out ? [e[0] + d.out[0], (a[1] + e[1]) / 2] : undefined} /></g>;
        })}
        {W_LEADS.map((l, i) => {
          const p: P = [sx(l.p[0]), sy(l.p[1])];
          return <g key={i} opacity={keepDims * (l.at >= 4 ? closeUp : 1)}><Lead p={p} to={[p[0] + l.d[0], p[1] + l.d[1]]} text={l.text} t={ramp(f, b(l.at), b(l.at) + 18)} ink={INK} paper={PAPER} /></g>;
        })}
        <Txt x={96} y={1030} ink={DIM} paper={PAPER} anchor="start" opacity={keepRulers * ramp(f, b(1), b(1.4))}>{`zoom ${Math.round((S / uBase) * 100)}%   x ${tx.toFixed(3)}   y ${ty.toFixed(3)}`}</Txt>
        <Txt x={W - 96} y={1030} ink={DIM} paper={PAPER} anchor="end" opacity={keepRulers * ramp(f, b(1), b(1.4))}>{`viewBox ${VB}`}</Txt>
      </svg>
      <div style={{ position: 'absolute', left: CX - RING_SIZE / 2, top: CY - RING_SIZE / 2, opacity: solid }}><Mark size={RING_SIZE} ink={INK} /></div>
    </Stage>
  );
};
