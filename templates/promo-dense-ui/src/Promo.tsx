// Dense-UI release promo: 9 sections from live takes plus type shots, 1,510 frames (50.3 s) at 30 fps.
// Story: promise, brand, prompt to app, keep adding, own the code, visual impact, built right, one command, mark.
// Motion: glyph-burst line, a wall of screens collapsing into the mark, the wash after a send, a window sliding
// beside its file tree, chips smearing into event bars, a line shrinking into its file, a macro crop with whip
// pans, a tile mosaic and a cut ladder of windows (lib/fx.tsx, lib/take.tsx).
// Each part is [frame from, frames, element]. The takes here are placeholder screens (lib/screens.tsx); swap in
// your own and pick each `at` so the take's click lands on a beat: at = clickSecond - (beatFrame - cut) / 30.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from 'remotion';
import { BRAND } from './brand';
import { TakeShot } from './lib/take';
import { Mosaic, Opener, SendSpray, Streaks } from './lib/fx';
import { Ask, Chips, Code, Install, Tree } from './shots/Type';
import { BrandBuild } from './shots/BrandBuild';

export const FPS = 30;
export const DURATION = 1510; // beat 102
const PRE = 30;

// take crops (take px, 3840x2410), framed on what each section is about
const C = {
  rows: { x: 200, y: 250, w: 1800, h: 1012 },
  tone: { x: 900, y: 780, w: 2040, h: 1148 },
  usage: { x: 570, y: 340, w: 2700, h: 1519 },
  trend: { x: 420, y: 470, w: 3000, h: 1688 },
  docs: { x: 520, y: 420, w: 2560, h: 1440 },
  boardQ: { x: 1200, y: 821, w: 2000, h: 1125 },   // one moved event and its row
  galleryMacro: { x: 760, y: 781, w: 1500, h: 844 }, // tight detail
  page: { x: 0, y: 221, w: 3840, h: 2160 },
};

type Part = [number, number, React.ReactNode];
// cuts sit on the bed's beat grid: beat n at bedOffset + n x 60/bpm seconds (here 0.9675 s + n x 0.48387 s at 124 BPM,
// grid extended back over the quiet intro). Bar = 4 beats = 58.06 frames.
// Big moves take the bed's own events: the drop (bar 8, 16.45 s) opens the rows take, the lift (bar 15, 30.0 s) is
// the whip, the break (bar 21, 41.6 s) is the install line, the return (bar 22) starts the cut ladder.
const beat = (n: number) => Math.round(FPS * (BRAND.music.bedOffset + (n * 60) / BRAND.music.bpm));
const cuts = [beat(7.5), beat(11.5), beat(16), beat(20), beat(22), beat(25.5), beat(32), beat(36), beat(40), beat(47), beat(54), beat(60),
  beat(68), beat(76), beat(84), beat(88), beat(89), beat(90), beat(91), beat(92), beat(102)];
const [B1, B2, B3a, B3b, B3c, B4a, B4b, B4c, B4d, B5a, B5b, B6a, B6b, B7a, B7b, B8a, L1, L2, L3, B9, END] = cuts;
const span = (a: number, b: number): [number, number] => [a, b - a];

const PARTS: Part[] = [
  [...span(0, B1), <Opener />],                                                              // 1 glyph line, wall, collapse to the mark
  [...span(B1, B2), <BrandBuild start={38} />],                                              // 2 the mark's fill drops on the cut
  [...span(B2, B3a), <Ask />],                                                               // 3 send click on beat 15
  [...span(B3a, B3b), <TakeShot name="shell" at={6.8} wash={[16, 0]} win={[1, 0.8]} winAt={[30, 48]} />], // lands out of the wash
  [...span(B3b, B3c), <Tree />],                                                             //   window slides right, files open
  [...span(B3c, B4a), <Chips />],                                                            // 4 chips join, smear into streaks
  [...span(B4a, B4b), <TakeShot name="board" at={2.1} fadeIn={14} win={[0.86, 1]} winAt={[34, 56]} crop2={C.boardQ} cropAt={[60, 100]} push={[1, 1]} />],
  [...span(B4b, B4c), <TakeShot name="rows" at={2.2} crop={C.rows} />],                     //   the drop: rows stream in
  [...span(B4c, B4d), <TakeShot name="rows" at={11.2} crop={C.rows} push={[1.04, 1.06]} wash={[0, 12]} />], // washes out
  [...span(B4d, B5a), <Code />],                                                             // 5 line retyped, shrinks into the file
  [...span(B5a, B5b), <TakeShot name="docs" at={2.9} crop={C.docs} fadeIn={10} />],
  [...span(B5b, B6a), <TakeShot name="tone" at={2.6} rate={1.26} crop={C.tone} push={[1.06, 1.0]} whip={[0, 8]} />], // 6 macro, whip out
  [...span(B6a, B6b), <TakeShot name="gallery" at={7.3} whip={[8, 0]} crop={C.galleryMacro} crop2={C.page} cropAt={[30, 80]} push={[1, 1.02]} />], // the lift
  [...span(B6b, B7a), <TakeShot name="usage" at={2.6} crop={C.usage} />],                   // 7 under the mosaic
  [...span(B7a, B7b), <TakeShot name="trend" at={2.6} crop={C.trend} wash={[12, 0]} />],
  [...span(B7b, B8a), <Install />],                                                          // 8 the break: one command
  [...span(B8a, L1), <TakeShot name="home" at={12.5} win={[0.8, 0.8]} push={[1.04, 1.06]} />],  //   cut ladder on beats
  [...span(L1, L2), <TakeShot name="board" at={8.5} win={[0.8, 0.8]} push={[1.04, 1.06]} />],
  [...span(L2, L3), <TakeShot name="usage" at={5.5} crop={C.usage} win={[0.8, 0.8]} push={[1.04, 1.06]} />],
  [...span(L3, B9), <TakeShot name="gallery" at={12.0} win={[0.8, 0.8]} push={[1.04, 1.06]} wash={[0, 10]} />],
  [...span(B9, END), <BrandBuild />],                                                        // 9 the mark on bar 23
];

// transition overlays that sit across a cut
const OVERLAYS: Part[] = [
  [B2 + 48, 30, <SendSpray />],                                       // glyphs over the wash after the send
  [B3c + 33, 44, <Streaks win={0.86} settle={30} fade={[28, 44]} />], // chips smear into the board's event bars
  [B6b, 24, <Mosaic src="gallery" t={7.3 + (B6b - B6a) / FPS} />],    // the outgoing shot breaks into tiles
];

// No captions in the landscape promo: the voice carries the script and the only type on screen is the product's own.

// Sound on the big moves and real interactions only. Each row is [hit frame, file, volume, frames]: the hit frame is
// where the sound's peak lands. Rows with a raw frame number were take events (clicks, drags) mapped through each
// shot's `at` and rate: re-map them to your own takes.
const PEAK: Record<string, number> = { // seconds from file start to the peak; measure your own files
  click: 0.001, grab: 0.04, drop: 0.04, snap: 0.04, swish: 0.04, 'sub-drop': 0.04, 'mark-hit': 0.01, ticks: 0,
};
type Sfx = [number, string, number, number?];
const SFX: Sfx[] = [
  // 1 opener: each word of the line, the code fragments, the wall, the collapse, the outline
  [15, 'click', 0.3], [29, 'click', 0.25], [44, 'click', 0.25], [58, 'click', 0.25],
  [73, 'ticks', 0.3, 14],
  [87, 'grab', 0.35], [92, 'swish', 0.4], [114, 'sub-drop', 0.45], [124, 'snap', 0.3],
  // 2 brand flash: the fill lands (the build starts at its f38)
  [B1 + 6, 'mark-hit', 0.6],
  // 3 the ask: typing, the send click; a click inside the take; the window slides beside its files
  [B2 + 6, 'ticks', 0.4, 25], [B2 + 50, 'click', 0.55],
  [292, 'click', 0.5],
  [B3b + 8, 'swish', 0.3],
  // 4 chips join, smear into the board; drag an event and drop it; the drop, a row opened
  [B3c + 19, 'snap', 0.45], [B3c + 38, 'swish', 0.35],
  [418, 'grab', 0.45], [458, 'drop', 0.45],
  [B4b, 'sub-drop', 0.4], [500, 'click', 0.55], [566, 'click', 0.5],
  // 5 the code: select, retype, shrink into the file; a tab click in the docs take
  [B4d + 18, 'grab', 0.4], [B4d + 26, 'ticks', 0.4, 18], [B4d + 62, 'swish', 0.3],
  [740, 'click', 0.55],
  // 6 whip out, a pick in the take; the mosaic
  [B6a, 'swish', 0.5], [918, 'click', 0.5],
  [B6b + 2, 'sub-drop', 0.4],
  // 7 a ruler dragged and let go, twice
  [1022, 'grab', 0.45], [1082, 'drop', 0.45], [1138, 'grab', 0.45], [1210, 'drop', 0.45],
  // 8 the install typing; the cut ladder
  [B7b + 3, 'ticks', 0.4, 31],
  [B8a, 'snap', 0.4], [L1, 'snap', 0.38], [L2, 'snap', 0.38], [L3, 'snap', 0.38],
  // 9 the mark: the bar sends, morphs, the fill lands
  [B9 + 6, 'click', 0.45], [B9 + 20, 'swish', 0.35], [B9 + 44, 'mark-hit', 0.65],
];

// voice: 14 lines from one generation call, each started on its cut. [frame, line]; lengths in frames from each wav.
const VOICE: [number, number][] = [
  [14, 1], [140, 2], [200, 3], [262, 4], [B3b, 5], [370, 6], [B4b + 2, 7], [B4d + 2, 8], [B5a, 9],
  [B5b + 5, 10], [B6a + 5, 11], [B6b + 4, 12], [B7a + 4, 13], [B7b + 2, 14],
];
const VOICE_LEN = [70, 40, 21, 56, 48, 70, 107, 39, 105, 75, 68, 59, 59, 125];

// music stops: the bed cuts out (3f fade) so a line or a sound plays alone, and comes back on a hit
const STOPS: [number, number][] = [
  [604, beat(44)],     // a question alone; back as the line shrinks into its file
  [884, B6a],          // a breath before the whip, back on the bed's lift
  [B7b - 2, B8a],      // the install line over the typing alone; back on the cut ladder
  [B9 - 4, B9 + 44],   // the mark builds in silence; the bed returns as the fill lands
];
const bedGain = (f: number) => {
  const stop = STOPS.reduce((g, [a, b]) => Math.min(g, interpolate(f, [a - 3, a, b, b + 3], [1, 0, 0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })), 1);
  // duck about 5 dB under the voice so the words sit on top
  const duck = !BRAND.audio.voice ? 1 : VOICE.reduce((g, [at, n]) => Math.min(g, interpolate(f, [at - 4, at, at + VOICE_LEN[n - 1], at + VOICE_LEN[n - 1] + 6], [1, 0.55, 0.55, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })), 1);
  return stop * duck * interpolate(f, [DURATION - 45, DURATION - 1], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
};

export const Promo: React.FC = () => (
  <AbsoluteFill style={{ background: BRAND.palette.canvas }}>
    {PARTS.map(([from, dur, el], i) => (
      <Sequence key={i} from={from} durationInFrames={dur} premountFor={PRE}>{el}</Sequence>
    ))}
    {OVERLAYS.map(([from, dur, el], i) => (
      <Sequence key={`o${i}`} from={from} durationInFrames={dur} premountFor={PRE}>{el}</Sequence>
    ))}
    {BRAND.audio.sfx && SFX.map(([hit, file, volume, frames], i) => (
      <Sequence key={`s${i}`} from={hit - Math.round(PEAK[file] * FPS)} durationInFrames={frames ?? 60}>
        <Audio src={staticFile(`sfx/${file}.wav`)} volume={volume} />
      </Sequence>
    ))}
    {BRAND.audio.voice && VOICE.map(([at, n]) => (
      <Sequence key={`v${n}`} from={at} durationInFrames={VOICE_LEN[n - 1] + 4}>
        <Audio src={staticFile(`voice/line-${String(n).padStart(2, '0')}.wav`)} />
      </Sequence>
    ))}
    {BRAND.audio.bed && <Audio src={staticFile('bed.wav')} volume={(f) => 0.6 * bedGain(f)} />}
  </AbsoluteFill>
);
