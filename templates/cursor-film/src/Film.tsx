import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Demo} from './Demo';
import {Carousel, Connect, CONNECT, End, Intro, INTRO, Row, Rows} from './Scenes';
import {BRAND} from './brand';
import {b, BEAT, FILM_FRAMES, BG, FPS} from './timing';

// About 60 s on the bed's tempo, every scene boundary on a kick. Beats: intro 0-8, row 8-16, connect 16-20,
// demo 1 20-48, carousel 48-52, demo 2 52-72, carousel 72-76, demo 3 76-100, rows 100-104, end 104-116.
const P1 = 'Add the records table to my page'; // fits the composer on one line
const P2 = 'Add the summary grid below it';
const P3 = 'Add the sorted list below them';
const reply = 'Added it to the page. It is open in the preview pane beside this chat.';
const turn = (prompt: string, slug: string) => [
  {kind: 'user' as const, text: prompt},
  {kind: 'tools' as const, text: 'Used 2 tools'},
  {kind: 'widget' as const, text: `${BRAND.name}  ${slug}`},
  {kind: 'reply' as const, text: reply},
];

// durations are next start minus this start: b() rounds per beat, so b(8) + b(8) can miss b(16) by a frame
type Shot = [number, number, React.ReactNode];
const SHOTS: Shot[] = [
  [0, INTRO, <Intro key="i" />],
  [b(8), b(16) - b(8), <Row key="r" />],
  [b(16), CONNECT, <Connect key="c" />],
  [b(20), b(28), <Demo key="d1" dur={b(28)} slug="demo-a" prompt={P1} reply={reply} />],
  [b(48), b(4), <Carousel key="k1" dur={b(4)} from="demo-a" to="demo-b" pass={['item-1', 'item-2', 'item-3']} />],
  [b(52), b(72) - b(52), <Demo key="d2" dur={b(72) - b(52)} slug="demo-b" zoom={2.2} prompt={P2} reply={reply} history={turn(P1, 'demo-a')} />],
  [b(72), b(76) - b(72), <Carousel key="k2" dur={b(76) - b(72)} from="demo-b" to="demo-c" pass={['item-4', 'item-5']} />],
  [b(76), b(100) - b(76), <Demo key="d3" dur={b(100) - b(76)} slug="demo-c" zoom={2} prompt={P3} reply={reply} history={[...turn(P1, 'demo-a'), ...turn(P2, 'demo-b')]} statuses={['Reading the request', 'Installing it with the CLI', 'Checking the page in the preview']} />],
  [b(100), b(104) - b(100), <Rows key="rw" />],
  [b(104), FILM_FRAMES - b(104), <End key="e" />],
];

// a hair of scale on every kick, decaying over the beat
const KickBump: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const k = Math.pow(1 - (f % BEAT) / BEAT, 3);
  return <AbsoluteFill style={{transform: `scale(${1 + 0.003 * k})`}}>{children}</AbsoluteFill>;
};

// Music only, no sound effects: the bed carries the film. It is mounted only when the file exists (`audio`).
export const Film: React.FC<{audio?: string[]}> = ({audio = []}) => (
  <AbsoluteFill style={{background: BG}}>
    <KickBump>
      {SHOTS.map(([from, dur, node], i) => (
        <Sequence key={i} from={from} durationInFrames={dur} premountFor={30}>
          {node}
        </Sequence>
      ))}
    </KickBump>
    {audio.includes(BRAND.music.file) && <Audio src={staticFile(BRAND.music.file)} startFrom={Math.round(BRAND.music.offset * FPS)} volume={BRAND.music.volume} />}
  </AbsoluteFill>
);
