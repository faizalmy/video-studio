import {BEATS} from "./beats";

export const FPS = 30;
export {BEATS};
const beat = (n: number) => {
  const b = BEATS.find((x) => x.n === n);
  if (!b) throw new Error(`No beat ${n}`);
  return b;
};
export const beatFrames = (n: number) => Math.round((beat(n).dur + beat(n).hold) * FPS);
export const beatSay = (n: number) => beat(n).say;
export const beatWords = (n: number) => beat(n).words;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9' ]/g, "").split(" ").filter(Boolean);

// Frame where a spoken phrase starts. Throws when the phrase is not in the voice, so a script change fails the
// build instead of leaving a move floating. `end` gives the frame where it stops.
export const words = (n: number) => ({
  at(phrase: string, opts: {end?: boolean} = {}) {
    const want = norm(phrase);
    const w = beat(n).words;
    for (let i = 0; i <= w.length - want.length; i++) {
      if (want.every((x, k) => w[i + k][0] === x)) {
        return Math.round((opts.end ? w[i + want.length - 1][2] : w[i][1]) * FPS);
      }
    }
    throw new Error(`Beat ${n}: "${phrase}" is not in the voice`);
  },
  // Start frame for each on-screen word: its spoken time when the voice says it within the next few words, else right after the previous word.
  times(text: string, from: number, gap = 5) {
    const w = beat(n).words;
    let cursor = 0;
    while (cursor < w.length && Math.round(w[cursor][1] * FPS) < from) cursor++;
    let last = from - gap;
    return text.split(" ").map((token, i) => {
      const want = norm(token)[0];
      const hit = w.slice(cursor, cursor + 6).findIndex((x) => x[0] === want);
      if (i === 0) {
        if (hit >= 0) cursor += hit + 1;
        last = from;
      } else if (hit >= 0) {
        cursor += hit + 1;
        last = Math.max(last + 2, Math.round(w[cursor - 1][1] * FPS));
      } else {
        last += gap;
      }
      return last;
    });
  },
});
