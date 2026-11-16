// The placeholder script, one beat per scene, and its word times.
// Word times here are ESTIMATED at about 155 words per minute so the template runs before any voice exists.
// Once the voice is generated, replace each beat's `words` with the Whisper alignment ([word, start s, end s],
// lowercase, punctuation stripped; see references/beat-sync.md section 4) and set `dur` to the wav's length.
type Word = [string, number, number];
export type Beat = {n: number; say: string; dur: number; hold: number; words: Word[]};

const WPM = 155;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9' ]/g, "");
const estimate = (n: number, say: string, hold: number): Beat => {
  const per = 60 / WPM;
  let t = 0;
  const words: Word[] = say.split(" ").map((token) => {
    const w: Word = [norm(token), +t.toFixed(2), +(t + per * 0.85).toFixed(2)];
    t += per + (/[.,]$/.test(token) ? 0.25 : 0); // a short breath after punctuation
    return w;
  });
  return {n, say, dur: +(words[words.length - 1][2] + 0.1).toFixed(2), hold, words};
};

export const BEATS: Beat[] = [
  estimate(1, "Three interface pieces you do not need to build from scratch. Each one is free, and one command adds it.", 0.4),
  estimate(2, "First, the sortable list. Drag a row to move it, and the new order saves on drop.", 0.6),
  estimate(3, "Second, the search bar. Type a word and the list filters as you type.", 0.6),
  estimate(4, "Third, the settings panel. Flip a switch and the change shows at once.", 0.6),
  estimate(5, "All three are free on your site. One command adds each one, and the code is yours to change.", 1.5),
];
