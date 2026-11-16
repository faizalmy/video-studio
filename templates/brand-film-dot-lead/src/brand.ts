// Everything brand-specific lives here. Swap these values for your brand profile's; motion and timing read them.
// Copy text verbatim from the brand's own site (never write a tagline). Measure geometry off the real logo file.

export const BRAND = {
  name: 'Brand',
  tagline: 'Your tagline here', // types in word by word: one word per half story beat, so keep it to about 5 words
  domain: 'example.com',
  command: 'npx your-cli add item', // unused in this film; kept so every template shares one brand.ts shape
  palette: {
    canvas: '#ffffff', // the page
    ink: '#0a0a0a', // type, the mark, the dark scenes' background
    muted: '#737373', // the domain and measurement labels
    surface: '#f5f5f5', // placeholder UI panels on the light canvas
    line: '#e5e5e5', // placeholder UI dividers
    accent: '#fafafa', // ink on dark scenes (the brand's own light neutral; no saturated accent here)
  },
  font: {
    display: 'system-ui, -apple-system, "Segoe UI", sans-serif', // the brand's own face; load it in Root.tsx if it is a file
    body: 'system-ui, -apple-system, "Segoe UI", sans-serif',
    mono: 'ui-monospace, Menlo, monospace', // measurements and coordinates only
  },
  track: '-0.025em', // the site's headline tracking
  // The placeholder mark in a 100 x 100 box: a faint outer frame, a rounded bar and the lead dot.
  // The dot leads every move of the film; the bar is drawn along its centre line; the frame is the "opening" scene's square.
  mark: {
    frame: { r: 33.333, t: 3.846 }, // outer rounded square: corner radius and stroke thickness (drawn at 0.2 opacity)
    bar: { x: 26, y: 25, w: 10, h: 50, r: 5 },
    dot: { cx: 66, cy: 34, r: 7 },
  },
  // The wordmark as SVG paths in the same units as the mark (absolute M L H V C Z only), cap top to baseline.
  // Placeholder: "NAME". Replace with your real wordmark's outlines; one letter per story beat in the wordmark scene.
  wordmark: {
    top: 32,
    base: 68,
    letters: [
      { d: 'M130 68V32H137L151 55V32H158V68H151L137 45V68Z', x0: 130, x1: 158 },
      { d: 'M170 68L182 32H190L202 68H194.5L192 60H180L177.5 68ZM182 53H190L186 40.5Z', x0: 170, x1: 202 },
      { d: 'M214 68V32H222L231 52L240 32H248V68H241V46L234 61H228L221 46V68Z', x0: 214, x1: 248 },
      { d: 'M260 32H284V39H267V46.5H282V53.5H267V61H284V68H260Z', x0: 260, x1: 284 },
    ],
  },
  music: {
    bpm: 116, // from the bed's grid fit (scripts/beat_grid.py)
    bedOffset: 49.667, // seconds into the track where the film starts, on a kick
    slow: 2, // story beat = this many music beats
  },
  // No audio ships. Drop public/bed.wav and public/sfx/impact.wav + slam.wav, then switch these on.
  audio: { bed: false, voice: false, sfx: false },
};
