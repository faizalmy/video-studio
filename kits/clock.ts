// clock.ts: the music clock. makeClock({bpm, fps, offsetFrames, slow, kickLead}) gives beat(n), b(n), real(n), ramp(),
// useStoryFrame() and sfxAt(). Every cut and move is written as a beat number, never a raw frame (beat-sync.md 2, 3).
// Used by beat-synced cards (morph-window-dot, card-swing, kick-bump) and kick-bump.tsx.
// NOTE: this ramp is (frame, from, TO, ease) snapped to a 1/8-beat grid; polish.tsx's ramp is (frame, start, DURATION, ease).
import { Easing, interpolate, useCurrentFrame } from 'remotion';

// A calm move splits into one push per half story beat, each landing on a kick and settling before the next.
// ramp() recognises these two by identity, so import them from here, never redefine them.
export const calm = Easing.bezier(0.22, 0.75, 0.2, 1);
// marks a ramp as typing: a fast burst on each kick, then steady slow letters that never stop before the next kick (M9)
export const typing = (t: number) => t;

export type ClockOptions = {
  bpm: number; // from the grid fit (scripts/beat_grid.py), not the tracker's own tempo
  fps: number;
  offsetFrames?: number; // film frame where music beat 0 sits (an intro before the bed); keep it a multiple of `slow`
  slow?: number; // story beats per music beat: 2 runs a brand film at half the music (M3); 1 for promos and reels
  kickLead?: number; // frames a hit's peak lands before the kick, so it reads as on the beat, not after it
};

export const makeClock = ({ bpm, fps, offsetFrames = 0, slow = 1, kickLead = 0.55 }: ClockOptions) => {
  // One story beat in story frames. Numerically it is also one music beat in film frames, since story frames run `slow` times slower.
  const T = (60 / bpm) * fps;
  const off = offsetFrames / slow; // the offset on the story clock
  const half = (n: number) => Math.round(n * 2) / 2;

  // Story frame of beat n, rounded. Fractions pass through: beat(0.25) is a real quarter beat.
  const beat = (n: number) => Math.round(off + n * T);
  // Story frame of beat n snapped to the half beat (the kick when slow = 2). b(0.25) is NOT a quarter: use T / 4.
  const b = (n: number) => Math.round(off + half(n) * T);
  // The same beat in film frames: use it for Sequence offsets, Audio and sound pins, never b().
  const real = (n: number) => b(n) * slow;
  // Story frame for animation code. Equals useCurrentFrame() when slow = 1.
  const useStoryFrame = () => useCurrentFrame() / slow;

  // The only way to animate on the music: from and to (story frames, never 0-1 fractions) snap to the T/8 grid, so every
  // start and stop lands on a sixteenth note when slow = 2 (an eighth when slow = 1). calm and typing split into pushes.
  const ramp = (f: number, from: number, to: number, ease: (t: number) => number = (t) => t) => {
    const g = T / 8;
    from = off + Math.round((from - off) / g) * g;
    to = off + Math.round((to - off) / g) * g;
    if (to <= from) return f >= to ? 1 : 0;
    const t = interpolate(f, [from, to], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    if (ease !== calm && ease !== typing) return ease(t);
    const n = Math.max(1, Math.round((to - from) / (T / 2))), x = t * n, i = Math.min(n - 1, Math.floor(x));
    const s = x - i;
    return (i + (ease === typing ? 0.45 * calm(s) + 0.55 * s : calm(s))) / n;
  };

  // Start frame for a sound effect so its peak (seconds into the file, measured, see sound.md) lands kickLead frames
  // before `frame`. Pass film frames: sfxAt(real(8), PEAK.slam).
  const sfxAt = (frame: number, peakSec: number) => Math.max(0, frame - Math.round(peakSec * fps + kickLead));

  return { bpm, fps, slow, offsetFrames, T, beatSec: 60 / bpm, beat, b, real, ramp, useStoryFrame, sfxAt };
};

export type Clock = ReturnType<typeof makeClock>;
