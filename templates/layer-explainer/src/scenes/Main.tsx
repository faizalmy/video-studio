import React from "react";
import {Audio, Sequence, staticFile} from "remotion";
import {BEATS, FPS, beatFrames} from "../kit/beat";
import {SCENES} from "./Scenes";

// The whole edit: one Sequence per beat (beats.json), its voice starting after the beat's silent pre-roll. A voice
// file is mounted only when it exists in public/ (`audio`, probed in Root), so the edit renders silent without it.
export const starts = BEATS.reduce<number[]>((acc, b, i) => [...acc, i === 0 ? 0 : acc[i - 1] + beatFrames(BEATS[i - 1].n)], []);
export const MAIN_FRAMES = starts[starts.length - 1] + beatFrames(BEATS[BEATS.length - 1].n);

export const Main: React.FC<{audio?: string[]}> = ({audio = []}) => (
  <>
    {BEATS.map((b, i) => {
      const Scene = SCENES[b.n];
      return (
        <Sequence key={b.n} name={`Beat ${b.n}`} from={starts[i]} durationInFrames={beatFrames(b.n)}>
          <Scene />
          {audio.includes(b.wav) && (
            <Sequence name="voice" from={Math.round(b.pre * FPS)}>
              <Audio src={staticFile(b.wav)} />
            </Sequence>
          )}
        </Sequence>
      );
    })}
  </>
);
