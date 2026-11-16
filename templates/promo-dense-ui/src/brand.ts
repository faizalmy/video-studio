// Everything brand-specific lives here. Fill it from your brand profile; the motion code reads only this file.
// Copy (opener, close line, domain) must come word for word from the brand's own pages.
export const BRAND = {
  name: "Brand",
  tagline: "Your tagline here",
  domain: "example.com",
  command: "npx your-cli add item",
  palette: {
    canvas: "#0b0e0d", // the dark stage every type shot sits on
    ink: "#fafafa",
    muted: "#8a8f8d",
    surface: "#151817", // composer, chips, editor
    line: "rgba(255,255,255,0.12)",
    accent: "#9fb3ff", // code function colour, selection tint
  },
  font: {
    display: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    body: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  // placeholder mark in a 100x100 box: the dot leads, the bar is what the prompt bar morphs into
  mark: {
    dot: { cx: 30, cy: 66, r: 15 },
    bar: { x: 54, y: 18, w: 24, h: 64, r: 12 },
  },
  // from the bed's grid fit: beat 0 sits bedOffset seconds into the track; the film starts at track 0
  music: { bpm: 124, bedOffset: 0.9675 },
  // no audio ships; drop your files into public/ and flip these on
  audio: {
    bed: false, // public/bed.wav
    voice: false, // public/voice/line-01.wav .. line-14.wav
    sfx: false, // public/sfx/<click|grab|drop|snap|swish|sub-drop|mark-hit|ticks>.wav
  },

  // template-specific copy (placeholders; replace with your own)
  copy: {
    opener: [[15, "Your"], [29, "Your opener"], [44, "line goes"], [58, "line goes here."]] as [number, string][],
    prompt: "Add the overview panel, as is.",
    chips: ["Add", "Board"] as [string, string],
    installOut: [
      [35, "Resolving packages.", true],
      [40, "Created 2 files:", true],
      [44, "components/panels/overview.tsx", false],
      [47, "components/panels/board.tsx", false],
    ] as [number, string, boolean][],
  },
  // the placeholder product screens (stand-ins for your live takes)
  screen: {
    bg: "#f4f4f3",
    panel: "#ffffff",
    ink: "#1c1c1c",
    muted: "#8c8c8a",
    faint: "#e3e3e0",
    // event colours on the board screen, dimmed so no streak reads as a saturated splash
    tints: ["#b9a6d9", "#9fb0d6", "#d9a3ae", "#d6bd8f", "#9cc7ad"],
  },
  // the send wash: hue laid over the inverted frame in colour blend; keep it a 16-frame transition
  wash: ["#f0a35e", "#8fd0f0", "#f08fb4", "#f2c38a"],
};
