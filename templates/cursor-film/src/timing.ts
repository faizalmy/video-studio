import {BRAND} from './brand';

// Film clock: 60 fps on the bed's tempo. One beat = 60/BPM s, one bar = 4 beats; at 116 BPM, 31.03 frames a beat.
export const FPS = 60;
export const BPM = BRAND.music.bpm;
export const BEAT = (60 / BPM) * FPS;
export const BAR = BEAT * 4;
// frame of a beat, snapped to the nearest half beat (kick or off-kick)
export const b = (n: number) => Math.round(Math.round(n * 2) / 2 * BEAT);
export const FILM_BARS = 29;
export const FILM_FRAMES = Math.round(FILM_BARS * BAR);

// neutral ink scale from brand.ts: no hue anywhere in the film's own chrome
export const INK = BRAND.palette.ink;
export const INK_2 = BRAND.palette.ink2;
export const MUTED = BRAND.palette.muted;
export const FAINT = BRAND.palette.faint;
export const LINE = BRAND.palette.line;
export const PAPER = BRAND.palette.paper;
export const BG = BRAND.palette.stage;
export const WASH = BRAND.palette.wash;
export const SANS = BRAND.font.sans;

export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
