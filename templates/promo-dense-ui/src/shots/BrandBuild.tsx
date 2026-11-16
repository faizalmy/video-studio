// The mark builds from the prompt bar (116f). The composer returns holding its line and sends at f6: the text
// accelerates off to the upper right (11f ease-in). One spring (damping 15, stiffness 95) drives x/y/w/h/r of the
// bar into the outline of the mark's bar (f10-38), then the bar's fill drops in (f38) and the dot follows (f48),
// each falling into its slot with a stretch on the way down and a squash on landing. On the bar line (f56) the mark
// slides left (9f) and the name settles letter by letter (scale 1.6 to 1 with blur 14 to 0, 2.2f apart, 9f each),
// the domain rises under it, and the lockup holds from f78.
// `start` skips into the build: the early brand flash (shot 2) opens with the outline already drawn.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { BRAND } from '../brand';
import { MARK_CY, MARK_SIZE, MARK_STROKE, markParts } from '../Mark';
import { EASE, bezier, mix, ramp, springAt } from '../lib/Polish';
import { Pointer, Stage, pressAt } from '../lib/ui';
import { ASK_TEXT } from './Type';

const FG = BRAND.palette.ink;
const BAR = { w: 1180, h: 132, r: 22 };
const SEND = 6, MORPH = 10, FILL_AT = 38, DOT_AT = 48, SHIFT = 56;
const LET0 = 63, LET_GAP = 2.2, LET_DUR = 9;
const NAME_SIZE = 100, GAP = 44;
// shortcut: name width is estimated from its length; measure your wordmark and set NAME_W if the lockup sits off-centre
const NAME_W = BRAND.name.length * NAME_SIZE * 0.6;
const LOCK_LEFT = 960 - (MARK_SIZE + GAP + NAME_W) / 2;
const MARK_DX = 960 - (LOCK_LEFT + MARK_SIZE / 2); // the mark sits centred while it assembles
const P = markParts(MARK_SIZE, 960, MARK_CY);

// a dropped part: spring fall from above into its slot, stretched by speed, squashed on the bounce
const drop = (f: number, at: number) => {
  if (f < at) return null;
  const s = springAt(f, at, { damping: 13, stiffness: 120, mass: 0.9 });
  const v = (s - springAt(f - 1, at, { damping: 13, stiffness: 120, mass: 0.9 })) * 300;
  const k = Math.max(-1, Math.min(1, v / 40));
  return { dy: -(1 - s) * 300, sx: 1 - 0.09 * k, sy: 1 + 0.14 * k, blur: Math.abs(v) > 14 ? Math.min(3, Math.abs(v) * 0.03) : 0 };
};

export const BrandBuild: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame() + start;
  const barIn = ramp(f, 0, 4, EASE.out);
  const flyT = ramp(f, SEND + 1, 11, bezier(0.5, 0, 0.9, 0.55));
  const m = f < MORPH ? 0 : springAt(f, MORPH, { damping: 15, stiffness: 95, mass: 1 });
  const mc = Math.min(1, m);
  const assembled = f >= FILL_AT;
  const shift = ramp(f, SHIFT, 9, EASE.swift);
  const dx = -MARK_DX * shift; // marks are laid out centred; the shift moves them to the lockup
  const cy = MARK_CY;
  const sendDown = ramp(f, SEND - 1, 2, EASE.linear) * (1 - ramp(f, SEND + 2, 5, EASE.out));

  // prompt bar -> outline of the mark's bar
  const b = P.bar;
  const ow = b.w + MARK_STROKE, oh = b.h + MARK_STROKE, or = b.r + MARK_STROKE / 2;
  const w = mix(BAR.w, ow, m), h = mix(BAR.h, oh, m), r = Math.max(0, mix(BAR.r, or, mc));
  const cx = mix(960, b.cx, m), ccy = mix(cy, b.cy, m);
  const bw = mix(1, MARK_STROKE, mc);
  const uiOut = Math.min(1, m * 3);
  const fillDrop = drop(f, FILL_AT), dotDrop = drop(f, DOT_AT);

  return (
    <Stage>
      {!assembled && (
        <div style={{
          position: 'absolute', left: cx - w / 2, top: ccy - h / 2, width: w, height: h, borderRadius: r, boxSizing: 'border-box', opacity: barIn,
          background: `rgba(23,23,23,${(1 - mc).toFixed(3)})`, border: `${bw.toFixed(2)}px solid rgba(255,255,255,${mix(0.14, 0.26, mc).toFixed(3)})`,
        }}>
          <div style={{ position: 'absolute', right: 28, top: (BAR.h - 76) / 2 - 1, width: 76, height: 76, borderRadius: 14, display: 'grid', placeItems: 'center', opacity: 1 - uiOut,
            background: sendDown > 0 ? `rgb(${Math.round(250 - 60 * sendDown)},${Math.round(250 - 60 * sendDown)},${Math.round(250 - 60 * sendDown)})` : FG, color: BRAND.palette.canvas }}>
            <svg width={34} height={34} viewBox="0 0 24 24"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        </div>
      )}
      {/* the line flies off, accelerating */}
      {flyT < 1 && (
        <div style={{
          position: 'absolute', left: 960 - BAR.w / 2 + 44, top: cy - 26, fontFamily: BRAND.font.display, fontSize: 52, fontWeight: 600, letterSpacing: '-0.025em', lineHeight: 1, color: FG, whiteSpace: 'pre',
          opacity: barIn * (1 - flyT), transform: `translate(${(flyT * 760).toFixed(1)}px, ${(-flyT * 420).toFixed(1)}px) rotate(${(-flyT * 9).toFixed(2)}deg)`,
          filter: flyT > 0.15 ? `blur(${(flyT * 6).toFixed(2)}px)` : undefined,
        }}>{ASK_TEXT}</div>
      )}
      {f < 20 && <Pointer x={960 + BAR.w / 2 - 66 + 4} y={cy + 6} press={pressAt(f, SEND)} opacity={ramp(f, 0, 3, EASE.out) * (1 - ramp(f, SEND + 4, 8, EASE.out))} />}

      {/* the lockup */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <g transform={`translate(${dx.toFixed(2)} 0)`}>
          {assembled && <rect x={b.x - MARK_STROKE / 2} y={b.y - MARK_STROKE / 2} width={ow} height={oh} rx={or} fill="none" stroke="#fff" strokeOpacity={0.26 * (1 - ramp(f, FILL_AT + 6, 8, EASE.out))} strokeWidth={MARK_STROKE} />}
          {fillDrop && (
            <g transform={`translate(0 ${fillDrop.dy.toFixed(2)}) translate(${b.cx} ${b.y + b.h}) scale(${fillDrop.sx.toFixed(4)} ${fillDrop.sy.toFixed(4)}) translate(${-b.cx} ${-(b.y + b.h)})`}
              style={{ filter: fillDrop.blur ? `blur(${fillDrop.blur.toFixed(2)}px)` : undefined }}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={b.r} fill={FG} />
            </g>
          )}
          {dotDrop && (
            <g transform={`translate(0 ${dotDrop.dy.toFixed(2)}) translate(${P.dot.cx} ${P.dot.cy + P.dot.r}) scale(${dotDrop.sx.toFixed(4)} ${dotDrop.sy.toFixed(4)}) translate(${-P.dot.cx} ${-(P.dot.cy + P.dot.r)})`}>
              <circle cx={P.dot.cx} cy={P.dot.cy} r={P.dot.r} fill={FG} />
            </g>
          )}
        </g>
      </svg>
      <div style={{ position: 'absolute', left: LOCK_LEFT + MARK_SIZE + GAP, top: cy - NAME_SIZE * 0.62, height: NAME_SIZE * 1.2, display: 'flex', alignItems: 'baseline',
        fontFamily: BRAND.font.display, fontSize: NAME_SIZE, fontWeight: 650, letterSpacing: '-0.02em', color: FG, lineHeight: 1.2, whiteSpace: 'pre' }}>
        {[...BRAND.name].map((ch, i) => {
          const t = ramp(f, LET0 + i * LET_GAP, LET_DUR, EASE.snappy);
          return (
            <span key={i} style={{ display: 'inline-block', opacity: Math.min(1, t * 2.5), transformOrigin: '50% 85%', transform: `scale(${mix(1.6, 1, t).toFixed(4)})`,
              filter: t < 1 ? `blur(${((1 - t) * 14).toFixed(2)}px)` : undefined }}>{ch}</span>
          );
        })}
      </div>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: cy + MARK_SIZE / 2 + 44, textAlign: 'center', fontSize: 40, fontWeight: 500, color: '#a3a3a3', letterSpacing: '-0.01em',
        opacity: ramp(f, 66, 10, EASE.out), transform: `translateY(${((1 - ramp(f, 66, 12, EASE.snappy)) * 18).toFixed(2)}px)`,
      }}>{BRAND.domain}</div>
    </Stage>
  );
};
