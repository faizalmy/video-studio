import {Easing, interpolate} from "remotion";

const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
export const glide = Easing.bezier(0.45, 0, 0.2, 1);
export const settle = Easing.bezier(0.16, 1, 0.3, 1);

// 0 -> 1 between frames a and b.
export const ramp = (t: number, a: number, b: number, easing = glide) => interpolate(t, [a, b], [0, 1], {...clamp, easing});

// 0 -> 1 from `from` (over `inDur`), back to 0 at `to` (over `outDur`): a callout's life.
export const life = (t: number, from: number, to: number, inDur = 12, outDur = 10) =>
  interpolate(t, [from, from + inDur, to - outDur, to], [0, 1, 1, 0], {...clamp, easing: settle});

// Linear map with clamping.
export const lerp = (t: number, at: number[], to: number[], easing = glide) => interpolate(t, at, to, {...clamp, easing});

// The camera never stops: a slow wander of a few screen px, a hair of scale and tilt, on periods that never line
// up, so a held shot still breathes (the reference's frame diff never drops to zero between moves).
export const wander = (t: number, amount = 1) => {
  const w = (period: number, phase: number) => Math.sin((t / period) * Math.PI * 2 + phase);
  return {
    x: 34 * amount * w(233, 0.4),
    y: 20 * amount * w(307, 1.9),
    s: 1 + 0.014 * amount * w(271, 2.7),
    rx: 0.5 * amount * w(389, 0.9),
    ry: 0.7 * amount * w(347, 4.1),
  };
};
