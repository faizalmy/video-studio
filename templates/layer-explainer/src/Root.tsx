import React from "react";
import {Composition, Folder, staticFile} from "remotion";
import {BEATS, FPS, beatFrames} from "./kit/beat";
import {MAIN_FRAMES, Main} from "./scenes/Main";
import {SCENES} from "./scenes/Scenes";

const present = async (files: string[]) =>
  (await Promise.all(files.map(async (f) => ((await fetch(staticFile(f), {method: "HEAD"}).catch(() => null))?.ok ? f : null)))).filter((f): f is string => !!f);

// 4K, 30 fps. Main is the whole edit with the voice; each beat also has its own composition for working on one scene.
export const Root: React.FC = () => (
  <Folder name="Layer-explainer">
    <Composition id="Main" component={Main} durationInFrames={MAIN_FRAMES} fps={FPS} width={3840} height={2160}
      defaultProps={{audio: [] as string[]}} calculateMetadata={async ({props}) => ({props: {...props, audio: await present(BEATS.map((b) => b.wav))}})} />
    <Folder name="Beats">
      {BEATS.map((b) => (
        <Composition key={b.n} id={`Beat-${b.n}`} component={SCENES[b.n]} durationInFrames={beatFrames(b.n)} fps={FPS} width={3840} height={2160} />
      ))}
    </Folder>
  </Folder>
);
