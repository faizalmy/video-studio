import React from 'react';
import { Composition, staticFile } from 'remotion';
import { CLICK, DURATION, FPS, Inspect } from './Inspect';

// No audio ships with the template: the click is mounted only when public/audio/click.mp3 exists.
const present = async (files: string[]) =>
  (await Promise.all(files.map(async (f) => ((await fetch(staticFile(f), { method: 'HEAD' }).catch(() => null))?.ok ? f : null)))).filter((f): f is string => !!f);

export const Root: React.FC = () => (
  <Composition id="Inspect" component={Inspect} durationInFrames={DURATION} fps={FPS} width={1920} height={1080}
    defaultProps={{ audio: [] as string[] }} calculateMetadata={async ({ props }) => ({ props: { ...props, audio: await present([CLICK]) } })} />
);
