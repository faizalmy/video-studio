import React from 'react';
import {Composition, staticFile} from 'remotion';
import {Film} from './Film';
import {BRAND} from './brand';
import {FILM_FRAMES, FPS} from './timing';

const present = async (files: string[]) =>
  (await Promise.all(files.map(async (f) => ((await fetch(staticFile(f), {method: 'HEAD'}).catch(() => null))?.ok ? f : null)))).filter((f): f is string => !!f);

// Vertical, 1080x1920 at 60 fps. Fonts: system stacks from brand.ts; add your own with @font-face here.
export const Root: React.FC = () => (
  <Composition id="Film" component={Film} durationInFrames={FILM_FRAMES} fps={FPS} width={1080} height={1920}
    defaultProps={{audio: [] as string[]}} calculateMetadata={async ({props}) => ({props: {...props, audio: await present([BRAND.music.file])}})} />
);
