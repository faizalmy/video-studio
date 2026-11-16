import {Composition} from "remotion";
import {Reel, TOTAL, FPS} from "./Reel";
import {Flow, TOTAL as FLOW_TOTAL} from "./Flow";

export const Root = () => (
  <>
    {/* morph flow: one shape that morphs through every scene */}
    <Composition id="Flow" component={Flow} durationInFrames={FLOW_TOTAL} fps={FPS} width={1080} height={1920} />
    {/* card swing: one tilted card per feature, swinging on the beat */}
    <Composition id="Reel" component={Reel} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{keyword: ""}} />
  </>
);
