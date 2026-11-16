import React from 'react';
import { CalculateMetadataFunction, Composition, staticFile } from 'remotion';
import { BlockCut, CLICK, END_CARD, FPS, segLen, type Props, type Seg } from './BlockCut';
import { BRAND } from './brand';

// No audio ships with the template: each sound is mounted only when its file is in public/, so it renders silent.
const SOUNDS = [BRAND.music.file, CLICK, 'sfx/grab.wav', 'sfx/drop.wav', 'sfx/swish.wav', 'sfx/snap.wav'];
const present = async (files: string[]) =>
  (await Promise.all(files.map(async (f) => ((await fetch(staticFile(f), { method: 'HEAD' }).catch(() => null))?.ok ? f : null)))).filter((f): f is string => !!f);

// --props '{"slug":"<folder in public/>"}' loads public/<slug>/{events.json,beats.json} (and take.mp4 with "video":true)
const meta: CalculateMetadataFunction<Props> = async ({ props }) => {
  const get = (f: string) => fetch(staticFile(`${props.slug}/${f}`), { cache: 'no-store' }).then((r) => r.json());
  const [events, beats, audio] = await Promise.all([get('events.json'), get('beats.json'), present(SOUNDS)]);
  const cut = (beats.segments as Seg[]).reduce((a, s) => a + segLen(s), 0);
  return { durationInFrames: Math.round((cut + END_CARD) * FPS), props: { ...props, events, beats, audio } };
};

export const Root: React.FC = () => (
  <>
    <Composition id="BlockCut" component={BlockCut} fps={FPS} width={1920} height={1080} durationInFrames={60}
      defaultProps={{ slug: 'take', bgm: true, video: false, theme: 'dark' } as Props} calculateMetadata={meta} />
    <Composition id="BlockCutLight" component={BlockCut} fps={FPS} width={1920} height={1080} durationInFrames={60}
      defaultProps={{ slug: 'take', bgm: true, video: false, theme: 'light' } as Props} calculateMetadata={meta} />
  </>
);
