import {AbsoluteFill, Audio, Easing, getInputProps, interpolate, Sequence, staticFile, useCurrentFrame} from "remotion";
import {BRAND} from "./brand";
import {CAPTURES, type Manifest, MOCKS} from "./captures";
import {Mark} from "./Mark";

export const INK = BRAND.palette.ink;
export const SURFACE = BRAND.palette.canvas;
const PALE = BRAND.palette.muted;
const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
export const settle = Easing.bezier(0.16, 1, 0.3, 1);
const glide = Easing.bezier(0.45, 0, 0.2, 1);
export const ramp = (t: number, a: number, b: number, easing = settle) => interpolate(t, [a, b], [0, 1], {...clamp, easing});

// Index of a labelled capture step, plus an offset for the frames around it.
export const step = (name: string, label: string, off = 0) => {
  const i = CAPTURES[name].frames.findIndex((f) => f.label === label);
  if (i < 0) throw new Error(`${name}: no step ${label}`);
  return i + off;
};

// Last frame of a step: the pointer has not moved yet and the transition it started has finished.
export const done = (name: string, label: string) => {
  const fr = CAPTURES[name].frames;
  let i = step(name, label);
  while (i + 1 < fr.length && fr[i + 1].x === fr[i].x && fr[i + 1].y === fr[i].y && !fr[i + 1].label) i++;
  return i;
};
export const lastFrame = (name: string) => CAPTURES[name].frames.length - 1;
export const clipSize = (name: string): [number, number] => [CAPTURES[name].clip.width, CAPTURES[name].clip.height];

// Time through a sequence goes by pointer travel plus a little per frame, so the cursor never teleports across one
// index and a settling menu still gets its share of the segment.
const travel = (m: Manifest) => {
  const u = [0];
  for (let i = 1; i < m.frames.length; i++) {
    u.push(u[i - 1] + Math.hypot(m.frames[i].x - m.frames[i - 1].x, m.frames[i].y - m.frames[i - 1].y) + 9);
  }
  return u;
};

export const Surface: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: SURFACE, fontFamily: BRAND.font.display, color: INK}}>
    {BRAND.footer && (
      <div style={{position: "absolute", left: 0, right: 0, top: 1620, textAlign: "center", fontSize: 48, fontWeight: 600, letterSpacing: "-0.02em", color: `color-mix(in srgb, ${PALE} 55%, ${SURFACE})`}}>
        {BRAND.footer}
      </div>
    )}
    {children}
  </AbsoluteFill>
);

// A line builds word by word from `at`: each word lands small, grey and low, then settles to ink, and the line
// recentres as it grows. `gap` is frames between words when no voice times are given.
export type Line = {text: string; at: number; bold?: boolean; size?: number; gap?: number; bar?: boolean; times?: number[]; weight?: number};
export const Build: React.FC<Line> = ({text, at, bold, size = 66, gap = 5, bar, times, weight = 400}) => {
  const t = useCurrentFrame();
  const parts = text.split(" ");
  const wipe = ramp(t, at, at + 11, glide);
  if (bar) {
    return (
      <div style={{display: "flex", justifyContent: "center"}}>
        <div
          style={{
            background: INK,
            color: BRAND.palette.surface,
            fontSize: size,
            fontWeight: 500,
            lineHeight: 1.2,
            letterSpacing: "-0.02em",
            padding: "10px 22px 12px",
            whiteSpace: "nowrap",
            clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`,
          }}
        >
          {text}
        </div>
      </div>
    );
  }
  return (
    <div style={{display: "flex", justifyContent: "center", whiteSpace: "nowrap", lineHeight: 1.16}}>
      {parts.map((w, i) => {
        const s = times ? times[i] : at + i * gap;
        const p = ramp(t, s, s + 14);
        const open = ramp(t, s, s + 9, glide);
        if (t < s) return null;
        return (
          <span key={i} style={{display: "inline-grid", gridTemplateColumns: `${open}fr`}}>
            <span
              style={{
                minWidth: 0,
                paddingRight: i < parts.length - 1 ? size * 0.24 : 0,
                fontSize: size,
                fontWeight: bold ? 700 : weight,
                letterSpacing: bold ? "-0.028em" : "-0.022em",
                color: `color-mix(in srgb, ${INK} ${p * 100}%, ${PALE})`,
                opacity: ramp(t, s, s + 3),
                transform: `translateY(${(1 - p) * size * 0.16}px) scale(${0.9 + p * 0.1})`,
                transformOrigin: "50% 80%",
              }}
            >
              {w}
            </span>
          </span>
        );
      })}
    </div>
  );
};

export const Lines: React.FC<{lines: Line[]; top: number; sync?: {times: (text: string, from: number) => number[]}}> = ({lines, top, sync}) => (
  <div style={{position: "absolute", left: 40, right: 40, top, display: "flex", flexDirection: "column", gap: 4}}>
    {lines.map((l, i) => (
      <Build key={i} {...l} times={sync && !l.bar ? sync.times(l.text, l.at) : undefined} />
    ))}
  </div>
);

// Where a sequence is at video frame t: frames a and b with blend f between them.
const scrub = (m: Manifest, keys: Key[], t: number) => {
  const u = travel(m);
  let j = 0;
  while (j < keys.length - 2 && t >= keys[j + 1][0]) j++;
  const [t0, i0] = keys[j];
  const [t1, i1, cut] = keys[Math.min(j + 1, keys.length - 1)];
  const p = t1 > t0 ? ramp(t, t0, t1, glide) : 1;
  if (cut) return {a: i0, b: i1, f: p, cut: true};
  if (i1 <= i0) return {a: i1, b: i1, f: p};
  const at = u[i0] + (u[i1] - u[i0]) * p;
  let a = i0;
  while (a < i1 - 1 && u[a + 1] <= at) a++;
  return {a, b: a + 1, f: Math.min(1, (at - u[a]) / (u[a + 1] - u[a]))};
};

export type Hit = [number, string, number];
// Sound for a capture, read off the scrub itself: a short press clicks, a long one grabs and drops, so sound stays on the action when timing changes.
export const pointerSfx = (name: string, keys: Key[]): Hit[] => {
  const m = CAPTURES[name];
  const out: Hit[] = [];
  let was: boolean | null = null;
  let last = keys[0][1];
  let downAt = 0;
  let downIdx = -1;
  for (let t = keys[0][0]; t <= keys[keys.length - 1][0]; t++) {
    const {a, b, f, cut} = scrub(m, keys, t);
    const i = f >= 0.5 ? b : a;
    // A fast scrub can step over a one-frame press, so walk every frame passed since the last video frame.
    for (let n = cut ? i : last; n <= i; n++) {
      const down = m.frames[n].down;
      if (was === false && down) {
        downAt = t;
        downIdx = n;
      }
      if (was === true && !down) {
        if (downIdx < 0) out.push([t, "drop", 0.55]);
        else if (n - downIdx > 6) out.push([downAt, "grab", 0.5], [t, "drop", 0.55]);
        else out.push([downAt, "click", 0.42]);
      }
      was = down;
    }
    last = i;
  }
  return out;
};

// Seconds from file start to each sound's peak, so a hit lands on its frame. Measure your own files (sound.md, S5).
const PEAK: Record<string, number> = {click: 0.001, grab: 0.04, drop: 0.04, snap: 0.04, swish: 0.04, "sub-drop": 0.04, "logo-hit": 0.01, ticks: 0};
// Plays public/sfx/<name>.wav only when BRAND.audio.sfx is on; the template ships no sound files.
export const Sfx: React.FC<{hits: Hit[]; typing?: [number, number]}> = ({hits, typing}) => {
  if (!BRAND.audio.sfx) return null;
  return (
    <>
      {hits.map(([hit, file, volume], i) => (
        <Sequence key={i} from={Math.max(0, hit - Math.round(PEAK[file] * 30))} durationInFrames={30} layout="none">
          <Audio src={staticFile(`sfx/${file}.wav`)} volume={volume} />
        </Sequence>
      ))}
      {typing && (
        <Sequence from={typing[0]} durationInFrames={typing[1] - typing[0]} layout="none">
          <Audio src={staticFile("sfx/ticks.wav")} volume={(t) => 0.24 * interpolate(t, [0, 3, typing[1] - typing[0] - 5, typing[1] - typing[0]], [0, 1, 1, 0], clamp)} loop />
        </Sequence>
      )}
    </>
  );
};

// A capture scrubbed through keys [videoFrame, captureIndex], pointer drawn from the capture's own positions.
// A third value true makes that segment a soft cut: a direct blend to the frame, with the cursor gliding over.
// Zoom keys [videoFrame, scale, clipX, clipY] push in.
export type Key = [number, number, boolean?];
export const Capture: React.FC<{
  name: string;
  width: number;
  top: number;
  from: number;
  to?: number;
  keys: Key[];
  zoom?: [number, number, number, number][];
  slideIn?: boolean;
  cursor?: boolean;
}> = ({name, width, top, from, to = Infinity, keys, zoom, slideIn = true, cursor = true}) => {
  const t = useCurrentFrame();
  const m = CAPTURES[name];
  keys.forEach((x, i) => {
    if (i && x[0] <= keys[i - 1][0]) throw new Error(`${name}: key ${i} at ${x[0]} is not after ${keys[i - 1][0]}`);
  });
  if (t < from || t >= to) return null;
  const k = width / m.clip.width;
  const height = m.clip.height * k;
  const {a, b, f} = scrub(m, keys, t);
  const A = m.frames[a];
  const B = m.frames[b];
  const px = (A.x + (B.x - A.x) * f) * k;
  const py = (A.y + (B.y - A.y) * f) * k;
  const press = (A.down ? 1 - f : 0) + (B.down ? f : 0);
  const z = zoom && zoom.length
    ? {
        s: interpolate(t, zoom.map((x) => x[0]), zoom.map((x) => x[1]), {...clamp, easing: glide}),
        x: interpolate(t, zoom.map((x) => x[0]), zoom.map((x) => x[2]), {...clamp, easing: glide}) * k,
        y: interpolate(t, zoom.map((x) => x[0]), zoom.map((x) => x[3]), {...clamp, easing: glide}) * k,
      }
    : {s: 1, x: width / 2, y: height / 2};
  // Keep the zoomed view inside the card so no empty edge shows.
  const ox = Math.min(0, Math.max(width - width * z.s, width / 2 - z.x * z.s));
  const oy = Math.min(0, Math.max(height - height * z.s, height / 2 - z.y * z.s));
  const enter = slideIn ? ramp(t, from, from + 12, Easing.bezier(0.22, 1, 0.36, 1)) : 1;
  const Mock = MOCKS[name];
  return (
    <div
      style={{
        position: "absolute",
        left: (1080 - width) / 2 + (enter - 1) * 1080,
        top,
        width,
        height,
        borderRadius: 26,
        background: BRAND.palette.surface,
        boxShadow: "0 0 0 1px rgba(40,42,38,0.07), 7px 9px 16px -4px rgba(52,54,48,0.28)",
        overflow: "hidden",
      }}
    >
      <div style={{position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${ox}px, ${oy}px) scale(${z.s})`, width, height}}>
        {/* placeholder UI at clip size, scaled to the card; a real capture would be an <Img> per frame here */}
        <div style={{position: "absolute", left: 0, top: 0, width: m.clip.width, height: m.clip.height, transformOrigin: "0 0", transform: `scale(${k})`}}>
          <Mock v={A.v + (B.v - A.v) * f} press={press} />
        </div>
        {cursor && !getInputProps().noCursor && <svg  /* noCursor: thumbnail stills */
          width={34}
          height={49}
          viewBox="0 0 26 37.5"
          style={{position: "absolute", left: px - 3, top: py - 3, overflow: "visible", transformOrigin: "3px 3px", transform: `scale(${(1 - press * 0.12) / z.s})`}}
        >
          <path d="M2 2 L2 29.5 L8.6 23.4 L12.9 33.4 L17.6 31.4 L13.4 21.6 L22.4 21.6 Z" fill="#000" stroke="#fff" strokeWidth={1.8} strokeLinejoin="round" />
        </svg>}
      </div>
      {/* A pushed-in view runs off the card's left side: fade it so no cell reads as sliced. */}
      {z.s > 1 && <div style={{position: "absolute", left: 0, top: 0, bottom: 0, width: 18, opacity: Math.min(1, z.s - 1) * 1.6, background: `linear-gradient(to right, ${BRAND.palette.surface} 15%, transparent)`}} />}
    </div>
  );
};

export const captureHeight = (name: string, width: number) => (CAPTURES[name].clip.height * width) / CAPTURES[name].clip.width;

// Raised bar that slides right into place: the mark plus the install command.
export const CommandBar: React.FC<{cmd: string; at: number; top: number; size?: number}> = ({cmd, at, top, size = 28}) => {
  const t = useCurrentFrame();
  if (t < at) return null;
  const p = ramp(t, at, at + 12);
  return (
    <div style={{position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center"}}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          padding: "20px 28px",
          borderRadius: 18,
          background: BRAND.palette.surface,
          boxShadow: "0 0 0 1px rgba(40,42,38,0.06), 5px 7px 12px -3px rgba(52,54,48,0.26)",
          transform: `translateX(${(p - 1) * 140}px)`,
          opacity: ramp(t, at, at + 5),
          fontFamily: BRAND.font.mono,
          fontSize: size,
          letterSpacing: "-0.02em",
          whiteSpace: "nowrap",
        }}
      >
        <Mark size={44} />
        {cmd}
      </div>
    </div>
  );
};

// Soft grey vignette across a cut, about 0.2 s: it rises on the last frames of a scene and clears on the first of the next.
export const Wipe: React.FC<{end?: number; first?: boolean}> = ({end, first}) => {
  const t = useCurrentFrame();
  const a = Math.max(first ? 0 : interpolate(t, [0, 7], [1, 0], clamp), end ? interpolate(t, [end - 4, end - 1], [0, 1], clamp) : 0);
  if (a <= 0) return null;
  return <AbsoluteFill style={{background: `radial-gradient(ellipse at center, transparent 30%, color-mix(in srgb, ${PALE} 75%, transparent) 100%)`, opacity: a}} />;
};

export const DropOut: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const t = useCurrentFrame();
  const p = ramp(t, at, at + 8, Easing.in(Easing.quad));
  return <AbsoluteFill style={{transform: `translateY(${p * 130}px)`, opacity: 1 - p}}>{children}</AbsoluteFill>;
};
