import React from "react";
import {AbsoluteFill, Audio, Sequence, interpolate, Easing, staticFile, useCurrentFrame} from "remotion";
import {BRAND} from "./brand";
import {Lockup} from "./Mark";
import {App, EVENTS, LAYERS, TAKE} from "./App";

/*
 * Card swing. Each feature is a tall card held at a slight 3D tilt that drifts; the change between features is
 * the card swinging away on its vertical axis while the next swings in; the title slides in sideways; the close
 * is a field of tilted cards in depth with the camera pushing through it, the install command in front.
 * Cards show the placeholder take (src/App.tsx); swap in your own take and re-measure the crops.
 */

const P = BRAND.palette;
const R = BRAND.reel;
export const FPS = 30;
const W = 1080;
const TW = TAKE.w;
const TH = TAKE.h;
const CANVAS = P.reelCanvas;
const SLATE = P.slate;
const INK = P.ink;
const FONT = BRAND.font.display;

// bed.wav: BPM from a grid fit; a strong beat at bedOffset s. The bed starts there, so beat k sits at k * BEAT.
const BEAT = 60 / BRAND.reelMusic.bpm;
const BED_AT = BRAND.reelMusic.bedOffset;
const beat = (k: number) => Math.round(k * BEAT * FPS);
const H = 7; // half of a swing: the outgoing card leaves over H frames before the beat, the next arrives over H after

const CARD = {w: 940, h: 1020, top: 340, radius: 28};
const PIVOT_Y = CARD.top + CARD.h / 2;

type Shot = {
  t0: number;
  t1: number;
  beats: number;
  c: [number, number];
  cw: [number, number];
  label?: string;
  line?: string;
};

// t0/t1: take seconds; c: take point on the card centre; cw: crop width from start to end of the shot
const SHOTS: Shot[] = [
  {t0: 6.95, t1: 9.9, beats: 6, c: [1110, 1150], cw: [1560, 1440]},
  {t0: 11.6, t1: 18.3, beats: 9, c: [1900, 1180], cw: [1600, 1500], label: R.labels[0], line: R.lines[0]},
  {t0: 21.9, t1: 25.0, beats: 6, c: [3420, 1180], cw: [1500, 1400], label: R.labels[1], line: R.lines[1]},
  {t0: 25.4, t1: 29.8, beats: 8, c: [3400, 1000], cw: [1760, 1660], label: R.labels[2], line: R.lines[2]},
  {t0: 31.2, t1: 35.0, beats: 7, c: [2160, 1150], cw: [1500, 1400], label: R.labels[3], line: R.lines[3]},
];
const INSTALL_BEATS = 7;
const SLATE_BEATS = 6;

const starts: number[] = [];
{
  let k = 0;
  for (const s of SHOTS) {
    starts.push(beat(k));
    k += s.beats;
  }
  starts.push(beat(k));
  starts.push(beat(k + INSTALL_BEATS));
  starts.push(beat(k + INSTALL_BEATS + SLATE_BEATS));
}
const durOf = (i: number) => starts[i + 1] - starts[i];
const INSTALL_AT = starts[SHOTS.length];
const SLATE_AT = starts[SHOTS.length + 1];
export const TOTAL = starts[SHOTS.length + 2];

const smooth = Easing.bezier(0.45, 0, 0.55, 1);
const settle = Easing.out(Easing.cubic);
const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;

// Crop of a source frame inside a box: source point c lands on the box centre.
const crop = (c: [number, number], cw: number, bw: number, bh: number, sw = TW, sh = TH): React.CSSProperties => {
  const s = bw / cw;
  const ch = bh / s;
  const cx = Math.min(Math.max(c[0], cw / 2), sw - cw / 2);
  const cy = Math.min(Math.max(c[1], ch / 2), sh - ch / 2);
  return {
    position: "absolute",
    left: 0,
    top: 0,
    transformOrigin: "0 0",
    transform: `translate(${bw / 2 - cx * s}px, ${bh / 2 - cy * s}px) scale(${s})`,
  };
};

const cardSkin: React.CSSProperties = {
  borderRadius: CARD.radius,
  overflow: "hidden",
  background: "#ffffff",
  boxShadow: "0 0 0 1px rgba(17,19,17,0.07), 0 2px 6px rgba(17,19,17,0.08)",
};

// Words sharpen in one after another; every word is on screen from frame 0.
const Words: React.FC<{text: string; style: React.CSSProperties; delay?: number}> = ({text, style, delay = 0}) => {
  const fr = useCurrentFrame();
  const words = text.split(" ");
  return (
    <div style={style}>
      {words.map((w, i) => {
        const t = fr - delay - i * 2;
        const blur = interpolate(t, [0, 10], [10, 0], {...clamp, easing: settle});
        const o = interpolate(t, [0, 10], [0.3, 1], clamp);
        return (
          <span key={i} style={{filter: `blur(${blur}px)`, opacity: o, display: "inline-block", whiteSpace: "pre"}}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </div>
  );
};

const lineStyle: React.CSSProperties = {
  position: "absolute",
  left: 90,
  right: 90,
  top: CARD.top + CARD.h + 88,
  textAlign: "center",
  fontFamily: FONT,
  fontWeight: 400,
  fontSize: 66,
  lineHeight: 1.2,
  letterSpacing: "-0.025em",
  color: INK,
  textWrap: "balance",
};

const labelStyle: React.CSSProperties = {
  position: "absolute",
  left: 0,
  right: 0,
  top: CARD.top - 78,
  textAlign: "center",
  fontFamily: FONT,
  fontWeight: 500,
  fontSize: 38,
  letterSpacing: "-0.015em",
  color: INK,
};

// The swing: the card, its label and its line turn as one panel about the card's centre line.
const swing = (fr: number, len: number, enter: boolean, exit: boolean) => {
  const e = enter ? interpolate(fr, [0, 2 * H], [0, 1], {...clamp, easing: settle}) : 1;
  const x = exit ? interpolate(fr, [len - 2 * H, len], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)}) : 0;
  const drift = Math.sin(fr / 36) * 2.2; // the held card keeps turning slightly
  const ry = -7 + drift - 78 * (1 - e) + 78 * x;
  const tx = 460 * (1 - e) - 460 * x;
  const o = interpolate(e, [0, 0.35], [0, 1], clamp) * interpolate(x, [0.2, 0.6], [1, 0], clamp);
  return {
    transformOrigin: `${W / 2}px ${PIVOT_Y}px`,
    transform: `translateX(${tx}px) rotateY(${ry}deg) rotateX(4deg) rotateZ(${1.4 + drift * 0.3}deg)`,
    opacity: o,
  };
};

const Panel: React.FC<{shot: Shot; len: number; first: boolean}> = ({shot, len, first}) => {
  const fr = useCurrentFrame();
  const local = first ? fr : fr - H; // frames since the beat this shot starts on
  const dur = len - (first ? H : 2 * H);
  const cw = interpolate(local, [0, dur], shot.cw, {...clamp, easing: smooth});
  const rate = (shot.t1 - shot.t0) / (dur / FPS);
  // live from the first frame of the swing: starts H frames of take time early
  const t = shot.t0 + ((local) / FPS) * rate;
  // title slides in sideways from the right edge at second 0
  const tx = interpolate(fr, [0, 16], [560, 0], {...clamp, easing: settle});
  const tb = interpolate(fr, [0, 16], [8, 0], clamp);
  return (
    <AbsoluteFill style={{perspective: 1800, perspectiveOrigin: `${W / 2}px ${PIVOT_Y}px`}}>
      <AbsoluteFill style={{...swing(fr, len, !first, true), transformStyle: "preserve-3d"}}>
        <div style={{...cardSkin, position: "absolute", left: (W - CARD.w) / 2, top: CARD.top, width: CARD.w, height: CARD.h}}>
          <App t={t} style={crop(shot.c, cw, CARD.w, CARD.h)} />
        </div>
        {shot.label ? <div style={labelStyle}>{shot.label}</div> : null}
        {shot.line ? (
          // the sentence starts once the card has landed, so it never shares the frame with the outgoing title
          <Sequence from={2 * H} layout="none">
            <Words text={shot.line} style={lineStyle} />
          </Sequence>
        ) : null}
        {first ? (
          // the title rides on the panel, so it swings away with the first card
          <div style={{position: "absolute", left: 0, right: 0, top: CARD.top + CARD.h + 76, textAlign: "center", transform: `translateX(${tx}px)`, filter: `blur(${tb}px)`}}>
            <div style={{fontFamily: FONT, fontWeight: 400, fontSize: 108, lineHeight: 1, letterSpacing: "-0.035em", color: INK}}>{R.title}</div>
            <Lockup width={200} style={{margin: "30px auto 0"}} />
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// The close: the reel's own screens float as tilted cards in depth, the camera pushes through, and the
// install command sits in front. Each tile is the take at a moment (t, seconds), cropped at half size.
const TILES: {t: number; c: [number, number]; cw: number; p: [number, number, number]; ry: number; rz: number}[] = [
  {t: 8.2, c: [560, 560], cw: 900, p: [-250, -500, -160], ry: 16, rz: -4},
  {t: 14.6, c: [960, 560], cw: 800, p: [270, -430, -300], ry: -14, rz: 5},
  {t: 23.0, c: [1720, 590], cw: 700, p: [-300, 30, -360], ry: 20, rz: 3},
  {t: 27.0, c: [1700, 600], cw: 850, p: [310, 70, -200], ry: -18, rz: -3},
  {t: 32.4, c: [1080, 560], cw: 760, p: [-240, 520, -240], ry: 12, rz: 4},
  {t: 20.6, c: [1080, 600], cw: 1100, p: [260, 560, -380], ry: -16, rz: -5},
];
const TILE = {w: 560, h: 380};
// the command on two lines: all but the last word, then the last word
const CMD = ((w) => [w.slice(0, -1).join(" "), w[w.length - 1]])(BRAND.command.split(" "));

const Install: React.FC<{len: number}> = ({len}) => {
  const fr = useCurrentFrame();
  const e = interpolate(fr, [0, 2 * H], [0, 1], {...clamp, easing: settle});
  const x = interpolate(fr, [len - 2 * H, len], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const push = interpolate(fr, [0, len], [-260, 140], {...clamp, easing: smooth});
  const turn = interpolate(fr, [0, len], [-6, 6], {...clamp, easing: smooth});
  const cy = interpolate(fr, [H, H + 12], [30, 0], {...clamp, easing: settle});
  return (
    <AbsoluteFill style={{perspective: 1600, perspectiveOrigin: `${W / 2}px ${PIVOT_Y}px`, opacity: interpolate(e, [0, 0.35], [0, 1], clamp) * (1 - x)}}>
      <AbsoluteFill style={{transformStyle: "preserve-3d", transformOrigin: `${W / 2}px ${PIVOT_Y}px`, transform: `translateZ(${push}px) rotateY(${turn}deg) scale(${0.92 + 0.08 * e})`}}>
        {TILES.map((t, i) => (
          <div
            key={i}
            style={{
              ...cardSkin,
              borderRadius: 18,
              position: "absolute",
              left: W / 2 + t.p[0] - TILE.w / 2,
              top: PIVOT_Y + t.p[1] - TILE.h / 2,
              width: TILE.w,
              height: TILE.h,
              transform: `translateZ(${t.p[2]}px) rotateY(${t.ry}deg) rotateZ(${t.rz}deg)`,
            }}
          >
            <App t={t.t} width={TW / 2} style={crop(t.c, t.cw, TILE.w, TILE.h, TW / 2, TH / 2)} />
          </div>
        ))}
        <div style={{position: "absolute", left: 0, right: 0, top: PIVOT_Y - 90, display: "flex", justifyContent: "center", transform: `translateZ(120px) translateY(${cy}px)`}}>
          <div
            style={{
              background: "#ffffff",
              borderRadius: 24,
              padding: "38px 46px",
              boxShadow: "0 0 0 1px rgba(17,19,17,0.08), 0 3px 10px rgba(17,19,17,0.12)",
              fontFamily: BRAND.font.mono,
              fontSize: 40,
              lineHeight: 1.4,
              color: INK,
              letterSpacing: "-0.01em",
            }}
          >
            <div>
              <span style={{color: "#8a8d88"}}>$ </span>
              {CMD[0]}
            </div>
            <div style={{paddingLeft: "1.2em"}}>{CMD[1]}</div>
          </div>
        </div>
      </AbsoluteFill>
      <Sequence from={H} layout="none">
        <Words text={R.installLine} style={lineStyle} />
      </Sequence>
    </AbsoluteFill>
  );
};

// The end slate, with the name sliding in sideways like the opener.
const Slate: React.FC<{keyword: string}> = ({keyword}) => {
  const fr = useCurrentFrame();
  const o = interpolate(fr, [0, H], [0, 1], clamp);
  const tx = interpolate(fr, [H, H + 16], [560, 0], {...clamp, easing: settle});
  const tb = interpolate(fr, [H, H + 16], [8, 0], clamp);
  const t: React.CSSProperties = {position: "absolute", left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 400, color: INK};
  return (
    <AbsoluteFill style={{background: SLATE, opacity: o}}>
      <div style={{...t, top: 462, fontSize: 64, letterSpacing: "-0.02em"}}>{R.kind}</div>
      <div style={{...t, top: 828, fontSize: 168, lineHeight: 1, letterSpacing: "-0.045em", transform: `translateX(${tx}px)`, filter: `blur(${tb}px)`}}>{R.title}</div>
      <div style={{...t, top: 1000, fontSize: 52, letterSpacing: "-0.02em"}}>{keyword ? `Comment "${keyword}" for the link` : BRAND.domain}</div>
      <Lockup width={300} style={{position: "absolute", left: (W - 300) / 2, top: 1360}} />
    </AbsoluteFill>
  );
};

// Real clicks inside each shot, mapped through its playback rate to reel frames.
const clicks: number[] = [];
const swishes: number[] = [];
SHOTS.forEach((s, i) => {
  const rate = (s.t1 - s.t0) / (durOf(i) / FPS);
  const at = (t: number) => starts[i] + Math.round(((t - s.t0) / rate) * FPS);
  for (const e of EVENTS) if (e.kind === "click" && e.t >= s.t0 && e.t < s.t1) clicks.push(at(e.t));
  for (const t of LAYERS) if (t >= s.t0 && t < s.t1) swishes.push(at(t) + 2);
});

// keyword: an optional comment-to-DM word on the end slate
export const Reel: React.FC<{keyword: string}> = ({keyword}) => (
  <AbsoluteFill style={{background: CANVAS}}>
    {SHOTS.map((s, i) => {
      const from = i === 0 ? 0 : starts[i] - H;
      const len = starts[i + 1] + H - from;
      return (
        <Sequence key={i} from={from} durationInFrames={len}>
          <Panel shot={s} len={len} first={i === 0} />
        </Sequence>
      );
    })}
    <Sequence from={INSTALL_AT - H} durationInFrames={beat(INSTALL_BEATS) + 2 * H}>
      <Install len={beat(INSTALL_BEATS) + 2 * H} />
    </Sequence>
    <Sequence from={SLATE_AT - H} durationInFrames={TOTAL - SLATE_AT + H}>
      <Slate keyword={keyword} />
    </Sequence>

    {BRAND.audio.bed ? (
      <Audio
        src={staticFile("bed.wav")}
        startFrom={Math.round(BED_AT * FPS)}
        volume={(fr) => interpolate(fr, [0, 3, TOTAL - 24, TOTAL], [0, 0.3, 0.3, 0], {extrapolateRight: "clamp"})}
      />
    ) : null}
    {BRAND.audio.sfx ? (
      <>
        {clicks.map((at, i) => (
          <Sequence key={`c${i}`} from={at} durationInFrames={20}>
            <Audio src={staticFile("sfx/click.wav")} volume={0.5} />
          </Sequence>
        ))}
        {/* a swish on every card swing, on the beat */}
        {starts.slice(1, SHOTS.length + 1).map((at, i) => (
          <Sequence key={`w${i}`} from={at - H} durationInFrames={30}>
            <Audio src={staticFile("sfx/swish.wav")} volume={0.3} />
          </Sequence>
        ))}
        {swishes.map((at, i) => (
          <Sequence key={`s${i}`} from={at} durationInFrames={30}>
            <Audio src={staticFile("sfx/swish.wav")} volume={0.15} />
          </Sequence>
        ))}
        <Sequence from={SLATE_AT} durationInFrames={60}>
          <Audio src={staticFile("sfx/logo-hit.wav")} volume={0.45} />
        </Sequence>
      </>
    ) : null}
  </AbsoluteFill>
);
