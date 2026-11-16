import {Composition} from "remotion";
import {FILM_FPS, FILM_FRAMES, Film} from "./Film";

// Using a font file? Load it here with @remotion/fonts and name its family in brand.ts.
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="BrandFilm" component={Film} durationInFrames={FILM_FRAMES} fps={FILM_FPS} width={1920} height={1080} />
  </>
);
