// Voice timing per beat (src/beats.json, written by ../build_beats.py from the Whisper words).
// Scenes place every move on the frame of the word that names it: at("a chip") -> frame inside the beat.
import beatsJson from "../beats.json";

export const FPS = 30;

type Beat = {n: number; wav: string; dur: number; pre: number; hold: number; words: [string, number, number][]};
export const BEATS = beatsJson as Beat[];

export const beat = (n: number) => {
  const b = BEATS.find((x) => x.n === n);
  if (!b) throw new Error(`No beat ${n} in beats.json`);
  return b;
};

export const beatFrames = (n: number) => {
  const b = beat(n);
  return Math.round((b.pre + b.dur + b.hold) * FPS);
};

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, "");

// Frame (inside the beat's Sequence) where `phrase` starts; nth occurrence; offset in frames.
// Throws when the phrase isn't in the voice, so a script change never leaves a move floating.
export const words = (n: number) => {
  const b = beat(n);
  const at = (phrase: string, nth = 1, offset = 0) => {
    const want = phrase.split(/\s+/).map(norm);
    let seen = 0;
    for (let i = 0; i + want.length <= b.words.length; i++) {
      if (want.every((w, j) => b.words[i + j][0] === w) && ++seen === nth) {
        return Math.round((b.pre + b.words[i][1]) * FPS) + offset;
      }
    }
    throw new Error(`Beat ${n}: "${phrase}" (#${nth}) not in the voice`);
  };
  const end = (phrase: string, nth = 1) => {
    const want = phrase.split(/\s+/).map(norm);
    let seen = 0;
    for (let i = 0; i + want.length <= b.words.length; i++) {
      if (want.every((w, j) => b.words[i + j][0] === w) && ++seen === nth) {
        return Math.round((b.pre + b.words[i + want.length - 1][2]) * FPS);
      }
    }
    throw new Error(`Beat ${n}: "${phrase}" (#${nth}) not in the voice`);
  };
  return {at, end, voiceFrom: Math.round(b.pre * FPS), total: beatFrames(n)};
};
