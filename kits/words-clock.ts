// words-clock.ts: the voice clock. makeWords(beats, fps) gives words(n).at("phrase") (frame the phrase starts, or ends
// with {end: true}) and words(n).times(text, from) (one start frame per on-screen word). Data is the Whisper word list
// per voice beat, passed in by the caller. Used by voice-led cards (voice-word-build, captions) (beat-sync.md 4).
export type WordTime = [string, number, number]; // [word, start s, end s]
export type VoiceBeat = { n: number; words: WordTime[] };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9' ]/g, '').split(' ').filter(Boolean);

export const makeWords = (beats: VoiceBeat[], fps: number) => {
  const beat = (n: number) => {
    const hit = beats.find((x) => x.n === n);
    if (!hit) throw new Error(`voice beat ${n} is missing`);
    return hit;
  };
  return (n: number) => ({
    // Throws when the phrase is not in the voice, so a script change fails the build instead of leaving a move floating.
    at(phrase: string, opts: { end?: boolean } = {}) {
      const want = norm(phrase);
      const w = beat(n).words;
      for (let i = 0; i <= w.length - want.length; i++) {
        if (want.every((x, k) => norm(w[i + k][0])[0] === x)) {
          return Math.round((opts.end ? w[i + want.length - 1][2] : w[i][1]) * fps);
        }
      }
      throw new Error(`beat ${n}: "${phrase}" is not in the voice`);
    },
    // Start frame for each on-screen word: its spoken time when the voice says it within the next few words, else
    // `gap` frames after the previous word. Words on screen may differ from the spoken ones.
    times(text: string, from: number, gap = 5) {
      const w = beat(n).words;
      let cursor = 0;
      while (cursor < w.length && Math.round(w[cursor][1] * fps) < from) cursor++;
      let last = from - gap;
      return text.split(' ').map((token, i) => {
        const want = norm(token)[0];
        const hit = w.slice(cursor, cursor + 6).findIndex((x) => norm(x[0])[0] === want);
        if (i === 0) {
          if (hit >= 0) cursor += hit + 1;
          last = from;
        } else if (hit >= 0) {
          cursor += hit + 1;
          last = Math.max(last + 2, Math.round(w[cursor - 1][1] * fps));
        } else {
          last += gap;
        }
        return last;
      });
    },
  });
};
