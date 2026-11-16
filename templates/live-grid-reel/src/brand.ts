// The one file you edit. Every brand value both compositions read lives here.
// Copy, palette, type and mark come from your brand profile; never invent them.
export const BRAND = {
  name: "Brand",
  tagline: "Your tagline here",
  domain: "example.com",
  command: "npx your-cli add item",
  palette: {
    canvas: "#eff1ee", // Flow page
    reelCanvas: "#f4f6f4", // Reel page
    slate: "#fdfdfd", // Reel end slate
    ink: "#121311",
    muted: "#7d817b",
    surface: "#ffffff",
    line: "#e6e8e4",
    accent: "#3f4a40", // tonal, used on the send button only
    dark: "#1c1d1b", // count flood
    darkSurface: "#262825", // count card
  },
  font: {
    display: "system-ui, -apple-system, 'Segoe UI', sans-serif",
    body: "system-ui, -apple-system, 'Segoe UI', sans-serif",
    mono: "ui-monospace, 'SF Mono', Menlo, monospace",
  },
  // placeholder mark in a 100x100 viewBox: a dot and a rounded bar
  mark: {dot: {cx: 30, cy: 50, r: 16}, bar: {x: 56, y: 22, w: 18, h: 56, r: 9}},
  // Flow bed fit (beat 0 = a strong kick at bedOffset seconds into bed.wav)
  music: {bpm: 124, bedOffset: 6.33},
  // Reel bed fit; set equal to music if both compositions use the same bed
  reelMusic: {bpm: 123, bedOffset: 5.851},
  // no audio ships: drop public/bed.wav, public/vo/<file>.wav, public/sfx/<name>.wav and flip these on
  audio: {bed: false, voice: false, sfx: false},

  // ---- Flow copy (all placeholders; replace with verbatim lines from your brand file) ----
  flow: {
    prompt: "Add a dashboard page",
    askLabel: "Ask, or run a command",
    tools: ["Search", "Read file", "Write file"],
    count: 100, // a rounded catalogue count
    countLabel: "things your product counts",
    countCard: "Feature label here",
    features: ["Feature line one", "Feature line two", "Feature line three"],
    proofNumber: 70,
    proofUnit: "hrs",
    proofAbove: "Without it",
    proofBelow: "A supporting line for the number",
    proofLine: "Your proof line here",
    shipLine: "Your result line here",
    closeLine: "Your closing line here",
  },
  // ---- Reel copy ----
  reel: {
    title: "UI type", // name the UI type, never the item's own name
    kind: "Item type",
    labels: ["Feature one", "Feature two", "Feature three", "Feature four"],
    lines: ["A plain line for feature one.", "A plain line for feature two.", "A plain line for feature three.", "A plain line for feature four."],
    installLine: "One command adds it.",
  },
};
