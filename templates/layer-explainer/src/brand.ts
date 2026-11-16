// Every brand value this template uses, in one place. Swap these for your brand profile's values; nothing else in
// src/ names a colour, font, mark or line of copy outside the product UI.
export const BRAND = {
  name: 'Placeholder',
  // copied word for word from your own site (H4); never written here
  tagline: 'Your published tagline, verbatim',
  palette: {
    ink: '#0a0a0a',
    paper: '#ffffff',
    muted: '#737373',
    line: '#e5e5e5',
    ground: '#121414', // end card ground
    callout: '#F0469A', // bars, brackets, bands and washes over the panel
  },
  font: {
    // a system stack until you add your own licensed face (load it in Root.tsx with @font-face)
    sans: 'system-ui, -apple-system, "Segoe UI", sans-serif',
    mono: 'ui-monospace, "SF Mono", Menlo, monospace',
    display: 'Georgia, "Times New Roman", serif', // section cards: put your own display face here
  },
  // the mark: a 100x100 viewBox, a ring and a dot (neutral placeholder; put your own paths here)
  mark: {
    viewBox: '0 0 100 100',
    paths: ['M50 4a46 46 0 1 0 0 92a46 46 0 1 0 0-92Zm0 10a36 36 0 1 1 0 72a36 36 0 1 1 0-72Z'],
    dot: { cx: 64, cy: 38, r: 9 },
  },
  // voice per beat lives in beats.json (public/voice/*.wav, not shipped); the edit renders silent without it
} as const;
