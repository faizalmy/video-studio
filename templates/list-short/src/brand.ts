// Everything brand-specific lives here. Fill it from your brand profile (brands/_template.md); never guess.
export const BRAND = {
  name: "Brand",
  tagline: "Your tagline here",
  domain: "example.com",
  command: "npx your-cli add item",
  palette: {
    canvas: "#eef0ec", // the surround every card floats on
    ink: "#1b1c1a", // type, the caption's spoken-word bar
    muted: "#a9aba7", // words still to come
    surface: "#ffffff", // card and command bar fill
    line: "#dcdeda", // placeholder UI rules and bars
    accent: "#5b6b5e", // placeholder UI switches and the dragged row
  },
  font: {
    display: "system-ui, -apple-system, 'Segoe UI', sans-serif",
    body: "system-ui, -apple-system, 'Segoe UI', sans-serif",
    mono: "ui-monospace, Menlo, monospace",
  },
  // Placeholder mark in a 100x100 viewBox: a dot and a rounded bar. Swap for your real mark's paths in Mark.tsx.
  mark: {dot: {cx: 30, cy: 50, r: 16}, bar: {x: 56, y: 18, w: 18, h: 64, r: 9}},
  music: {bpm: 120, bedOffset: 0},
  // Audio files never ship. Turn a flag on once the file is in public/: voice/01.wav..., bed.wav, sfx/<name>.wav.
  audio: {bed: false, voice: false, sfx: false},
  bedVolume: 0.12,
  // Shown faintly under every scene; set to "" to hide.
  footer: "example.com",
};
