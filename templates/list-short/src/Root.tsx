import {Composition, Folder} from "remotion";
import {BEATS, beatFrames} from "./beat";
import {Main, MAIN_FRAMES, SCENES} from "./Scenes";

const size = {fps: 30, width: 1080, height: 1920};

export const RemotionRoot: React.FC = () => (
  <Folder name="List-short">
    <Composition id="Main" component={Main} durationInFrames={MAIN_FRAMES} {...size} />
    <Folder name="Beats">
      {BEATS.map((b) => (
        <Composition key={b.n} id={`Beat-${b.n}`} component={SCENES[b.n]} durationInFrames={beatFrames(b.n)} {...size} />
      ))}
    </Folder>
  </Folder>
);
