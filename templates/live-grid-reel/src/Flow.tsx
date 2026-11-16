import React from "react";
import {AbsoluteFill, Audio, Sequence, interpolate, Easing, staticFile, useCurrentFrame} from "remotion";
import {BRAND} from "./brand";
import {Lockup, Mark} from "./Mark";
import {App, Thumb} from "./App";

/*
 * Flow: one shape that keeps morphing. Every scene opens from a dot at the centre and closes back into it:
 * dot to panel, panel to circle, circle to dot, dot to card. Text sharpens in, prompts type, numbers count.
 * Copy comes from brand.ts (placeholders until you paste verbatim lines from your brand file).
 */

const P = BRAND.palette;
const F = BRAND.flow;
export const FPS = 30;
export const W = 1080;
export const HGT = 1920;
export const CX = W / 2;
export const CY = HGT / 2;
export const LIGHT = P.canvas;
export const DARK = P.dark;
export const CARD_DARK = P.darkSurface;
export const INK = P.ink;
export const MUTE = P.muted;
export const MONO = BRAND.font.mono;

// bed.wav: BPM from a grid fit; the kick sits at bedOffset s, so the bed starts there and beat k lands on
// frame k * BEAT. Every move below starts on a beat and lasts a whole or half beat.
export const BEAT = 60 / BRAND.music.bpm;
const BED_AT = BRAND.music.bedOffset;
export const beat = (k: number) => Math.round(k * BEAT * FPS);

// Scene lengths in beats. With voice: each scene's line length rounded up to whole beats. In the source bed the
// kick drops on beats 21-22: the count opens on the kick's return at 23.
const SCENES = {open: 12, ask: 11, count: 10, feat: 10, time: 13, ship: 10, close: 9};
// [scene, file in public/vo, seconds to the last spoken word]
const VO: [keyof typeof SCENES, string, number][] = [
  ["open", "01-open", 5.46],
  ["ask", "02-ask", 4.4],
  ["count", "03-count", 4.5],
  ["feat", "04-features", 4.4],
  ["time", "05-time", 3.88],
  ["ship", "06-ship", 3.44],
  ["close", "07-close", 4.16],
];
const at: Record<keyof typeof SCENES, number> = {} as never;
{
  let k = 0;
  for (const key of Object.keys(SCENES) as (keyof typeof SCENES)[]) {
    at[key] = beat(k);
    k += SCENES[key];
  }
}
export const TOTAL = beat(Object.values(SCENES).reduce((a, b) => a + b, 0));
const len = (key: keyof typeof SCENES) => beat(SCENES[key]);

export const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
// expo-like in-out: the shape leaves quickly and settles softly
export const inOut = Easing.bezier(0.83, 0, 0.17, 1);
export const settle = Easing.out(Easing.cubic);
export const kf = (fr: number, ts: number[], vs: number[]) => interpolate(fr, ts, vs, {...clamp, easing: inOut});

// ---------- the morphing window ----------
// A rounded window onto full-frame content. It turns into an ink dot as it gets small.
type WinProps = {ts: number[]; w: number[]; h: number[]; r: number[]; cy?: number[]; bg: string; edge?: boolean; dot?: string; children?: React.ReactNode};
export const Win: React.FC<WinProps> = ({ts, w, h, r, cy, bg, edge, dot = INK, children}) => {
  const fr = useCurrentFrame();
  const ww = kf(fr, ts, w);
  const hh = kf(fr, ts, h);
  const rr = kf(fr, ts, r);
  const yy = cy ? kf(fr, ts, cy) : CY;
  const left = CX - ww / 2;
  const top = yy - hh / 2;
  const ink = interpolate(Math.min(ww, hh), [18, 150], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: ww,
        height: hh,
        borderRadius: rr,
        overflow: "hidden",
        background: bg,
        boxShadow: edge && ink < 1 ? `0 0 0 1px rgba(18,19,17,${0.07 * (1 - ink)}), 0 2px 6px rgba(18,19,17,${0.07 * (1 - ink)})` : undefined,
      }}
    >
      <div style={{position: "absolute", left: -left, top: -top, width: W, height: HGT}}>{children}</div>
      <div style={{position: "absolute", inset: 0, background: dot, opacity: ink}} />
    </div>
  );
};

// ---------- surfaces ----------
// The product as the backdrop: a wall of its own screens (placeholder dark thumbnails here) on a tilted plane
// that drifts diagonally. Dimmed and softened so white type reads on top.
const TILE_W = 760;
const TILE_H = 506;
const GAP = 30;
const COLS = 4;
const ROWS = 8;
const WALL_N = 27;
export const Wall: React.FC<{seed?: number; speed?: number; offset?: number; dim?: number}> = ({seed = 0, speed = 1, offset = 0, dim = 0.2}) => {
  const fr = useCurrentFrame() + offset;
  const pw = COLS * (TILE_W + GAP);
  const ph = ROWS * (TILE_H + GAP);
  const drift = fr * 1.1 * speed;
  return (
    <AbsoluteFill style={{background: "#0d0e0d", overflow: "hidden", perspective: 2200}}>
      <div
        style={{
          position: "absolute",
          left: CX - pw / 2,
          top: CY - ph / 2,
          width: pw,
          height: ph,
          transformOrigin: "50% 50%",
          transform: `rotateX(28deg) rotateZ(-14deg) translate(${-drift * 0.5}px, ${-drift}px) scale(1.15)`,
          filter: "blur(0.8px) brightness(1.2)",
        }}
      >
        {Array.from({length: COLS * (ROWS + 4)}).map((_, i) => {
          const col = i % COLS;
          const row = Math.floor(i / COLS);
          const shift = col % 2 ? (TILE_H + GAP) / 2 : 0; // staggered columns, like a masonry wall
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: col * (TILE_W + GAP),
                top: row * (TILE_H + GAP) + shift - 2 * (TILE_H + GAP) + 400,
                width: TILE_W,
                height: TILE_H,
                borderRadius: 18,
                overflow: "hidden",
                boxShadow: "0 0 0 1px rgba(255,255,255,0.06)",
              }}
            >
              <Thumb i={(i * 7 + seed) % WALL_N} w={TILE_W} h={TILE_H} />
            </div>
          );
        })}
      </div>
      <AbsoluteFill style={{background: `rgba(10,11,10,${dim})`}} />
    </AbsoluteFill>
  );
};

// ---------- type ----------
// Words land one per sixteenth note: each rises a little, sharpens from a blur, and passes through a faint
// grey before full ink. Leaving, they lift and blur out a frame apart.
export const SIXTEENTH = (BEAT / 4) * FPS;
export const beatLen = (k: number) => BEAT * FPS * k;
export const Words: React.FC<{text: string; style: React.CSSProperties; delay?: number; out?: number}> = ({text, style, delay = 0, out}) => {
  const fr = useCurrentFrame();
  const words = text.split(" ");
  return (
    <div style={style}>
      {words.map((w, i) => {
        const t = fr - delay - i * SIXTEENTH;
        let blur = interpolate(t, [0, 10], [12, 0], {...clamp, easing: settle});
        let y = interpolate(t, [0, 12], [0.32, 0], {...clamp, easing: settle});
        let o = interpolate(t, [0, 3, 12], [0, 0.32, 1], clamp);
        if (out !== undefined) {
          const u = fr - out - i;
          blur += interpolate(u, [0, 7], [0, 12], clamp);
          y -= interpolate(u, [0, 7], [0, 0.25], {...clamp, easing: Easing.in(Easing.cubic)});
          o *= interpolate(u, [0, 7], [1, 0], clamp);
        }
        return (
          <span key={i} style={{filter: `blur(${blur}px)`, opacity: o, transform: `translateY(${y}em)`, display: "inline-block", whiteSpace: "pre"}}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </div>
  );
};

// Slot-style counter: each digit column spins and lands on its final digit, left to right, one per eighth note,
// the last on the beat given. A hidden "0" keeps every column on the text baseline, so commas, "+" and units
// line up; the column clips to its own line box with soft top and bottom edges.
export const Roll: React.FC<{value: number; end: number; spins?: number}> = ({value, end, spins = 2}) => {
  const fr = useCurrentFrame();
  const str = value.toLocaleString("en-US");
  const digits = [...str].filter((c) => /\d/.test(c)).length;
  let di = 0;
  return (
    <>
      {[...str].map((c, i) => {
        if (!/\d/.test(c)) return <span key={i}>{c}</span>;
        const k = di++;
        const d = Number(c);
        const land = end - (digits - 1 - k) * SIXTEENTH * 2;
        const start = end - beatLen(2); // spins start on a beat, two beats before landing
        const roll = (f: number) => interpolate(f, [start, land], [0, d + 10 * (spins + k)], {...clamp, easing: Easing.out(Easing.cubic)});
        const pos = roll(fr);
        // vertical motion blur from the spin speed: a streak while spinning, sharp once landed
        const blur = Math.min(Math.abs(roll(fr) - roll(fr - 1)) * 7, 9);
        const fade = "linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)";
        return (
          <span key={i} style={{display: "inline-block", position: "relative", clipPath: "inset(0 -0.1em)", WebkitMaskImage: fade, maskImage: fade}}>
            <span style={{visibility: "hidden"}}>0</span>
            <span style={{position: "absolute", left: 0, right: 0, top: `${-(pos % 10)}lh`, textAlign: "center", filter: blur >= 1 ? `url(#vblur${Math.round(blur)})` : undefined}}>
              {Array.from({length: 11}).map((_, j) => (
                <span key={j} style={{display: "block"}}>
                  {j % 10}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </>
  );
};

export const Typed: React.FC<{text: string; start: number; cps?: number; caret?: boolean; caretColor?: string}> = ({text, start, cps = 28, caret = true, caretColor = INK}) => {
  const fr = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor(((fr - start) / FPS) * cps)));
  const done = n >= text.length;
  const on = fr >= start && (!done || Math.floor(fr / 15) % 2 === 0);
  return (
    <span>
      {text.slice(0, n)}
      {caret ? <span style={{display: "inline-block", width: 3, height: "1em", marginLeft: 3, verticalAlign: "-0.12em", background: caretColor, opacity: on ? 1 : 0}} /> : null}
    </span>
  );
};

export const center = (top: number, size: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  position: "absolute",
  left: 90,
  right: 90,
  top,
  textAlign: "center",
  fontFamily: BRAND.font.display,
  fontWeight: 400,
  fontSize: size,
  lineHeight: 1.15,
  letterSpacing: "-0.03em",
  color: INK,
  textWrap: "balance",
  ...extra,
});

// ---------- scenes ----------
// 1. The mark grows into a panel with the logo, the panel becomes a circle while the line sharpens in, then a dot.
const Open: React.FC = () => {
  const fr = useCurrentFrame();
  const b = beat;
  const ts = [0, b(1), b(2), b(4), b(5), b(11), b(12)];
  const markO = interpolate(fr, [b(1), b(1.5)], [1, 0], clamp);
  const logoO = interpolate(fr, [b(1.5), b(2), b(4), b(4.5)], [0, 1, 1, 0], clamp);
  const logoS = interpolate(fr, [b(1), b(2)], [0.8, 1], {...clamp, easing: settle});
  const ring = (k: number) => {
    const t = fr - b(5 + k * 0.5);
    const rad = 430 + interpolate(t, [0, 40], [0, 120 + k * 150], {...clamp, easing: settle});
    const o = interpolate(t, [0, 6], [0, 0.35], clamp) * interpolate(fr, [b(10.5), b(11)], [1, 0], clamp);
    return <div key={k} style={{position: "absolute", left: CX - rad, top: CY - rad, width: rad * 2, height: rad * 2, borderRadius: "50%", boxShadow: `inset 0 0 0 1.5px rgba(18,19,17,${o})`}} />;
  };
  return (
    <AbsoluteFill>
      {[0, 1].map(ring)}
      <Win ts={ts} w={[0, 0, 960, 960, 860, 860, 18]} h={[0, 0, 1400, 1400, 860, 860, 18]} r={[0, 0, 44, 44, 430, 430, 9]} bg="transparent">
        <Wall seed={11} />
        <Lockup width={420} color="#ffffff" style={{position: "absolute", left: CX - 210, top: CY - 60, height: 120, opacity: logoO, transform: `scale(${logoS})`}} />
        <Words text={BRAND.tagline} delay={b(5)} out={b(10.5)} style={center(CY - 72, 60, {left: 200, right: 200, color: "#ffffff"})} />
      </Win>
      {/* the opening mark sits on the window until it opens */}
      <Mark size={64} style={{position: "absolute", left: CX - 32, top: CY - 32, opacity: fr < b(1) ? 1 : markO}} />
    </AbsoluteFill>
  );
};

// 2. The dot opens into a generic assistant chat: the prompt types in the composer and is sent, the assistant runs
// tool steps one per beat, then hands back the install command.
export const CA = {bg: P.surface, text: P.ink, dim: P.muted, line: P.line, bubble: "#eef0ec", code: "#f5f6f4", send: P.accent};
const PROMPT = F.prompt;
const CMD = BRAND.command;
const TOOLS = F.tools;
const CARD2 = {w: 960, h: 900};
// typing speeds chosen so the prompt fills beats 1-3 and the command beats 7-9
const PROMPT_CPS = PROMPT.length / (2 * BEAT);
const CMD_CPS = CMD.length / (2 * BEAT);
// neutral assistant avatar: a ring with a centre dot (swap for your own glyph)
export const AssistantGlyph: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="16" fill="none" stroke={CA.text} strokeWidth="3" />
    <circle cx="20" cy="20" r="6" fill={CA.text} />
  </svg>
);
const Ask: React.FC = () => {
  const fr = useCurrentFrame();
  const b = beat;
  const L = len("ask");
  const pad = 48;
  const left = CX - CARD2.w / 2 + pad;
  const top = CY - CARD2.h / 2 + pad;
  const inner = CARD2.w - 2 * pad;
  const sent = b(3.5);
  const toolAt = (i: number) => b(4 + i);
  const cmdAt = b(7);
  const sans: React.CSSProperties = {fontFamily: BRAND.font.body, fontSize: 30, letterSpacing: "-0.01em", color: CA.text, lineHeight: 1.4};
  const appear = (at: number): React.CSSProperties => ({
    opacity: interpolate(fr, [at, at + 5], [0, 1], clamp),
    transform: `translateY(${interpolate(fr, [at, at + 8], [12, 0], {...clamp, easing: settle})}px)`,
  });
  const tick = (at: number) => (
    <svg width="30" height="30" viewBox="0 0 34 34" style={{opacity: interpolate(fr, [at, at + 4], [0, 1], clamp)}}>
      <path d="M8 17.5 L14.5 24 L26 10.5" fill="none" stroke={CA.dim} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  const composerTop = top + CARD2.h - 2 * pad - 132;
  return (
    <AbsoluteFill>
      <Words text={F.askLabel} delay={b(1)} out={L - b(1)} style={center(CY - CARD2.h / 2 - 100, 40, {color: MUTE})} />
      <Win ts={[0, b(1), L - b(1), L]} w={[18, CARD2.w, CARD2.w, 18]} h={[18, CARD2.h, CARD2.h, 18]} r={[9, 28, 28, 9]} bg={CA.bg} edge>
        {/* content leaves half a beat before the card closes, so the shrinking card never crops it */}
        <div style={{position: "absolute", inset: 0, opacity: interpolate(fr, [L - b(1.5), L - b(1)], [1, 0], clamp)}}>
          {/* the sent message, right-aligned in its bubble */}
          <div style={{position: "absolute", left, top, width: inner, display: "flex", justifyContent: "flex-end", ...appear(sent)}}>
            <div style={{...sans, background: CA.bubble, borderRadius: 18, padding: "16px 24px"}}>{PROMPT}</div>
          </div>
          {/* the assistant's turn: its glyph, then each tool call as a row, one per beat */}
          <div style={{position: "absolute", left, top: top + 112, ...appear(toolAt(0) - 4)}}>
            <AssistantGlyph size={40} />
          </div>
          {TOOLS.map((t, i) => {
            const at = toolAt(i);
            const done = at + b(0.5);
            return (
              <div key={t} style={{position: "absolute", left, top: top + 172 + i * 78, width: inner, boxSizing: "border-box", height: 64, padding: "0 20px", border: `1.5px solid ${CA.line}`, borderRadius: 14, display: "flex", alignItems: "center", gap: 16, ...appear(at)}}>
                <Mark size={28} style={{opacity: 0.85}} />
                <span style={{...sans, fontSize: 27}}>
                  <span style={{color: CA.dim}}>{BRAND.name} · </span>
                  <span>{t}</span>
                </span>
                <span style={{marginLeft: "auto", display: "flex"}}>{tick(done)}</span>
              </div>
            );
          })}
          {/* the command it hands back, as a code block */}
          <div style={{position: "absolute", left, top: top + 172 + 3 * 78 + 24, width: inner, boxSizing: "border-box", background: CA.code, border: `1.5px solid ${CA.line}`, borderRadius: 14, padding: "20px 24px", fontFamily: MONO, fontSize: 25, lineHeight: 1.45, color: CA.text, ...appear(cmdAt)}}>
            <Typed text={CMD} start={cmdAt} cps={CMD_CPS} caret={false} />
          </div>
          {/* composer */}
          <div style={{position: "absolute", left, top: composerTop, width: inner, height: 132, boxSizing: "border-box", background: "#ffffff", border: `1.5px solid ${CA.line}`, borderRadius: 22, padding: "22px 24px"}}>
            <div style={{...sans, color: fr < b(1) || fr >= sent ? CA.dim : CA.text}}>
              {fr < b(1) || fr >= sent ? "Reply…" : <Typed text={PROMPT} start={b(1)} cps={PROMPT_CPS} />}
            </div>
            {/* send button, live once there is text */}
            <div style={{position: "absolute", right: 18, bottom: 16, width: 44, height: 44, borderRadius: 12, background: CA.send, opacity: fr >= b(1) && fr < sent ? 1 : 0.4, display: "flex", alignItems: "center", justifyContent: "center"}}>
              <svg width="22" height="22" viewBox="0 0 24 24">
                <path d="M12 19 V5 M5.5 11.5 L12 5 L18.5 11.5" fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </div>
      </Win>
    </AbsoluteFill>
  );
};

// 3. The dot floods the frame dark, the count rolls up, then the dark frame shrinks into a card on the wall.
const Count: React.FC = () => {
  const fr = useCurrentFrame();
  const b = beat;
  const L = len("count");
  const plus = interpolate(fr, [b(4), b(4.5)], [0, 1], clamp);
  const cardW = 900;
  const cardH = 640;
  // content leaves half a beat before the card closes, so the shrinking window never crops the number
  const outO = interpolate(fr, [L - b(1.5), L - b(1)], [1, 0], clamp);
  const labelO = interpolate(fr, [b(5), b(5.5)], [0, 1], clamp) * outO;
  return (
    <AbsoluteFill>
      <Sequence from={b(4)} layout="none">
        <Wall seed={23} speed={1.4} dim={0.45} />
      </Sequence>
      {/* the card is lifted a step off the dimmed wall and closes into a light dot, so the morph reads on dark */}
      <Win ts={[0, b(1), b(4), b(5), L - b(1), L]} w={[18, W + 40, W + 40, cardW, cardW, 18]} h={[18, HGT + 40, HGT + 40, cardH, cardH, 18]} r={[9, 0, 0, 30, 30, 9]} bg={fr < b(4) ? DARK : CARD_DARK} dot={fr < b(4) ? INK : "#f4f5f3"}>
        <div style={center(CY - 150, 220, {color: "#ffffff", fontWeight: 300, letterSpacing: "-0.035em", fontVariantNumeric: "tabular-nums", lineHeight: 1, opacity: outO})}>
          {/* lands on the kick's return (reel beat 23), after the bed's two-beat drop */}
          <Roll value={F.count} end={b(4)} />
          <span style={{opacity: plus}}>+</span>
        </div>
        <div style={center(CY + 110, 46, {color: "#a3a7a0", letterSpacing: "-0.02em", opacity: outO})}>{F.countLabel}</div>
        <div style={{position: "absolute", left: CX - cardW / 2 + 50, top: CY - cardH / 2 + 44, fontFamily: BRAND.font.display, fontSize: 40, letterSpacing: "-0.02em", color: "#ffffff", opacity: labelO}}>{F.countCard}</div>
      </Win>
    </AbsoluteFill>
  );
};

// 4. The wall carries on; one feature per three beats, then the wall closes into a circle and a dot.
const FEATS = F.features;
const Feat: React.FC = () => {
  const L = len("feat");
  return (
    <AbsoluteFill>
      <Win ts={[0, L - beat(3), L - beat(2), L - beat(1), L]} w={[W + 40, W + 40, 860, 860, 18]} h={[HGT + 40, HGT + 40, 860, 860, 18]} r={[0, 0, 430, 430, 9]} bg="transparent">
        <Wall seed={23} speed={1.4} dim={0.45} offset={len("count") - beat(4)} />
        {FEATS.map((f, i) => (
          <Words key={f} text={f} delay={beat(3 * i)} out={i < FEATS.length - 1 ? beat(3 * i + 2.5) : L - beat(1.5)} style={center(CY - 110, 96, {left: 150, right: 150, color: "#ffffff", letterSpacing: "-0.035em"})} />
        ))}
      </Win>
    </AbsoluteFill>
  );
};

// 5. One visual fact: 70 dots gather around a number, then they go and the proof line stays.
const DOTS: {x: number; y: number; tone: number; order: number}[] = (() => {
  let s = 41;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); // seeded, deterministic
  const pts: {x: number; y: number; tone: number; order: number}[] = [];
  const step = 74;
  for (let row = -8; row <= 8; row++) {
    for (let col = -6; col <= 6; col++) {
      const x = CX + col * step + (row % 2 ? step / 2 : 0);
      const y = CY + row * step * 0.87;
      if (Math.abs(x - CX) < 470 && Math.abs(y - CY) < 250) continue; // room for the number and its line
      if (Math.abs(x - CX) > 450 || Math.abs(y - CY) > 560) continue;
      pts.push({x, y, tone: rnd(), order: rnd()});
    }
  }
  return pts.sort((a, b) => a.order - b.order).slice(0, 70);
})();
const Time: React.FC = () => {
  const fr = useCurrentFrame();
  const b = beat;
  const L = len("time");
  const goAt = b(8.5); // after the voice's last word
  const numO = interpolate(fr, [goAt, goAt + b(0.5)], [1, 0], clamp);
  return (
    <AbsoluteFill>
      {DOTS.map((d, i) => {
        const inAt = (i / 70) * b(4);
        const outAt = goAt + (i / 70) * b(1);
        const s = interpolate(fr, [inAt, inAt + 6], [0, 1], {...clamp, easing: settle}) * interpolate(fr, [outAt, outAt + 8], [1, 0], {...clamp, easing: Easing.in(Easing.cubic)});
        const col = d.tone < 0.45 ? "#8f9a8e" : d.tone < 0.8 ? "#bcc4ba" : "#4c524b";
        return <div key={i} style={{position: "absolute", left: d.x - 17, top: d.y - 17, width: 34, height: 34, borderRadius: "50%", background: col, transform: `scale(${s})`}} />;
      })}
      <div style={center(CY - 96, 150, {fontWeight: 300, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1, opacity: numO})}>
        <Roll value={F.proofNumber} end={b(4)} spins={1} />
        {/* the plus grows into its own width, so the count never sits next to an empty gap */}
        <span style={{display: "inline-block", clipPath: "inset(-0.3em 0)", whiteSpace: "nowrap", maxWidth: interpolate(fr, [b(4), b(4.5)], [0, 110], {...clamp, easing: settle})}}>+</span>
        <span style={{fontSize: 64, letterSpacing: "-0.02em", marginLeft: 18}}>{F.proofUnit}</span>
      </div>
      {/* label the figure so it never reads as a claim it is not */}
      <div style={center(CY - 200, 44, {color: MUTE, letterSpacing: "-0.02em", opacity: numO})}>{F.proofAbove}</div>
      <div style={center(CY + 72, 36, {left: 160, right: 160, color: MUTE, letterSpacing: "-0.015em", opacity: numO * interpolate(fr, [b(1), b(1.5)], [0, 1], clamp)})}>{F.proofBelow}</div>
      <Words text={F.proofLine} delay={b(9.5)} out={L - b(1)} style={center(CY - 84, 72, {left: 150, right: 150})} />
    </AbsoluteFill>
  );
};

// 6. The dot opens into the live take (placeholder UI): whole view first, then the card grows tall while the
// camera pushes in on one control (the filter popover). Crop numbers are in take pixels (4320x2580).
const SHIP = {t0: 11.6, t1: 18.3};
const CARD_CY = CY - 130;
const WHOLE = {w: 1000, cw: 3760, c: [2160, 1167]};
const CLOSE = {w: 960, h: 1140, cw: 1600, c: [1980, 1150]};
const Ship: React.FC = () => {
  const fr = useCurrentFrame();
  const L = len("ship");
  const rate = (SHIP.t1 - SHIP.t0) / (L / FPS);
  const hWhole = Math.round((WHOLE.w * 2160) / WHOLE.cw);
  const ts = [0, beat(1), beat(3), beat(5), L - beat(1), L];
  const cardW = kf(fr, ts, [18, WHOLE.w, WHOLE.w, CLOSE.w, CLOSE.w, 18]);
  // the crop follows the card's own size, so it never stretches
  const cw = kf(fr, [ts[2], ts[3]], [WHOLE.cw, CLOSE.cw]);
  const cx = kf(fr, [ts[2], ts[3]], [WHOLE.c[0], CLOSE.c[0]]);
  const cy = kf(fr, [ts[2], ts[3]], [WHOLE.c[1], CLOSE.c[1]]);
  const s = Math.max(cardW, WHOLE.w * 0.9) / cw;
  return (
    <AbsoluteFill>
      <Win ts={ts} w={[18, WHOLE.w, WHOLE.w, CLOSE.w, CLOSE.w, 18]} h={[18, hWhole, hWhole, CLOSE.h, CLOSE.h, 18]} r={[9, 26, 26, 30, 30, 9]} cy={[CY, CARD_CY, CARD_CY, CARD_CY, CARD_CY, CY]} bg="#ffffff" edge>
        <App t={SHIP.t0 + (fr / FPS) * rate} style={{position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${CX - cx * s}px, ${CARD_CY - cy * s}px) scale(${s})`}} />
      </Win>
      <Words text={F.shipLine} delay={beat(1)} out={L - beat(1)} style={center(CARD_CY + CLOSE.h / 2 + 84, 72)} />
    </AbsoluteFill>
  );
};

// 7. The closing line, then the dot opens into the panel with the logo: the opening, mirrored.
const Close: React.FC = () => {
  const fr = useCurrentFrame();
  const b = beat;
  const p = b(4);
  return (
    <AbsoluteFill>
      <Words text={F.closeLine} delay={b(0)} out={p - b(1)} style={center(CY - 80, 72, {left: 150, right: 150})} />
      <Sequence from={p} layout="none">
        <Win ts={[0, b(1)]} w={[18, 900]} h={[18, 1260]} r={[9, 44]} cy={[CY, CY - 90]} bg="transparent">
          <Wall seed={11} />
          <Lockup width={420} color="#ffffff" style={{position: "absolute", left: CX - 210, top: CY - 90 - 60, height: 120, opacity: interpolate(fr - p, [b(0.5), b(1)], [0, 1], clamp)}} />
        </Win>
      </Sequence>
      <Words text={BRAND.domain} delay={p + b(1)} style={center(CY - 90 + 630 + 70, 48, {color: MUTE})} />
    </AbsoluteFill>
  );
};

export const Flow: React.FC = () => {
  const order: [keyof typeof SCENES, React.FC][] = [
    ["open", Open],
    ["ask", Ask],
    ["count", Count],
    ["feat", Feat],
    ["time", Time],
    ["ship", Ship],
    ["close", Close],
  ];
  // the voiceover: one line per scene, starting on the scene's first beat; the music ducks under each line
  const voiceAt = VO.map(([key]) => at[key]);
  const duck = (f: number) => {
    if (!BRAND.audio.voice) return 1;
    let d = 1;
    VO.forEach(([, , end], i) => {
      d = Math.min(d, interpolate(f, [voiceAt[i] - 3, voiceAt[i] + 3, voiceAt[i] + end * FPS + 6, voiceAt[i] + end * FPS + 14], [1, 0.5, 0.5, 1], clamp));
    });
    return d;
  };
  return (
    <AbsoluteFill style={{background: LIGHT}}>
      {/* vertical-only blurs for the spinning counter digits */}
      <svg width={0} height={0} style={{position: "absolute"}}>
        <defs>
          {Array.from({length: 9}).map((_, i) => (
            <filter key={i} id={`vblur${i + 1}`} x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation={`0 ${(i + 1) * 2}`} />
            </filter>
          ))}
        </defs>
      </svg>
      {order.map(([key, C]) => (
        <Sequence key={key} from={at[key]} durationInFrames={len(key)}>
          <C />
        </Sequence>
      ))}
      {BRAND.audio.bed ? (
        <Audio src={staticFile("bed.wav")} startFrom={Math.round(BED_AT * FPS)} volume={(f) => interpolate(f, [0, 3, TOTAL - 24, TOTAL], [0, 0.3, 0.3, 0], clamp) * duck(f)} />
      ) : null}
      {BRAND.audio.voice
        ? VO.map(([key, file], i) => (
            <Sequence key={`v${i}`} from={voiceAt[i]} durationInFrames={len(key)}>
              <Audio src={staticFile(`vo/${file}.wav`)} volume={1} />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
  );
};
