// follow-cam.tsx: followCam(), a camera that trails the cursor of a recorded take with a soft lag, zooms in while the
// cursor rests on a hover or click, punches on Enter, and frames the whole panel on a 'wide' mark. Pure function of time.
// Args: events (the take's action log), t (s), start (panel centre), fit (zoom that shows the whole panel), opts.
// Returns {c: [x, y] centre in take px, s: zoom}. Card: follow-cam. Scale the take by s about c to frame it.
import { Easing } from 'remotion';

// The action log a recorder writes: one entry per action, times in seconds of the take, boxes in take px [x, y, w, h].
export type TakeEvent = { t: number; kind: 'hover' | 'click' | 'grab' | 'drop' | 'key' | 'type' | 'mark' | string; box?: number[]; key?: string; name?: string; text?: string };

export type FollowOptions = {
  fps: number;
  base?: number; // zoom while travelling
  close?: number; // zoom while resting on a hover or click
  lag?: number; // follow time constant, s
  zoomLag?: number; // zoom time constant, s
  lead?: number; // s the recorder starts gliding before the logged action
  glideDur?: number; // s the recorder's glide lasts
  look?: Record<number, [number, number]>; // lean toward what an action opens (a tooltip above, a popover below), by event index
};

const MOVES = ['hover', 'click', 'grab', 'drop'];

// The recorder's own cursor path, replayed from the log. Match `lead`, `glideDur` and the curve to your recorder.
export const cursorAt = (ev: TakeEvent[], t: number, start: [number, number], lead = 0.62, glideDur = 0.55) => {
  const glide = Easing.bezier(0.33, 0.9, 0.3, 1);
  let p = start;
  for (const e of ev) {
    if (!e.box || !MOVES.includes(e.kind)) continue;
    const t0 = e.t - lead;
    if (t < t0) break;
    const k = glide(Math.min(1, (t - t0) / glideDur));
    const q: [number, number] = [e.box[0] + e.box[2] / 2, e.box[1] + e.box[3] / 2];
    p = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  }
  return p;
};

// shortcut: walks the lag filter from 0 to t on every frame (O(frames) per frame); fine for clips under a minute,
// precompute an array once with useMemo if a long take renders slowly.
export const followCam = (ev: TakeEvent[], t: number, start: [number, number], fit: number, o: FollowOptions) => {
  const { fps, base = 0.6, close = 0.78, lag = 0.2, zoomLag = 0.32, lead = 0.62, glideDur = 0.55, look = {} } = o;
  const rests = ev.filter((e) => e.box && (e.kind === 'hover' || e.kind === 'click'));
  const enter = ev.find((e) => e.kind === 'key' && e.key === 'Enter');
  // a 'wide' mark shows the whole panel until the cursor next moves toward something
  const moves = ev.filter((e) => e.box && MOVES.includes(e.kind)).map((e) => e.t - lead);
  const wides = ev.filter((e) => e.kind === 'mark' && e.name === 'wide').map((m) => [m.t, moves.find((g) => g > m.t) ?? Infinity]);
  const isWide = (x: number) => wides.some(([a, z]) => x >= a && x < z);
  let c = start, s = fit;
  const dt = 1 / fps, a = 1 - Math.exp(-dt / lag), b = 1 - Math.exp(-dt / zoomLag);
  for (let x = 0; x <= t + 1e-9; x += dt) {
    const cur = cursorAt(ev, x, start, lead, glideDur);
    const li = ev.findIndex((e, i) => look[i] && x >= e.t - 0.3 && x < e.t + 1.5);
    const off = li >= 0 ? look[li] : [0, 0];
    const aim: [number, number] = isWide(x) ? start : [cur[0] + off[0], cur[1] + off[1]];
    c = [c[0] + (aim[0] - c[0]) * a, c[1] + (aim[1] - c[1]) * a];
    const resting = rests.some((e) => x >= e.t && x < e.t + 1.3);
    const punch = enter && x >= enter.t && x < enter.t + 0.35 ? 0.1 : 0;
    s = s + ((isWide(x) ? fit : resting ? close : base) + punch - s) * b;
  }
  return { c, s };
};
