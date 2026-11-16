// Every brand value this film uses, in one place. Swap these for your brand profile's values. Copy lines word for
// word from your own site (H4): the heading, the tagline lines and the site line are never written here.
export const BRAND = {
  name: 'Placeholder',
  site: 'example.com',
  // the category heading typed over the row of items (verbatim, from your site)
  heading: 'Your verbatim category heading for these items',
  // the closing line, typed in, then folded into the wordmark: your tagline, wrapped to two lines (verbatim)
  tagline: ['Your published tagline,', 'verbatim'],
  palette: {
    ink: '#0a0a0a',
    ink2: '#404040',
    muted: '#737373',
    faint: '#a3a3a3',
    line: '#e5e5e5',
    paper: '#ffffff',
    wash: '#fafafa',
    stage: '#f0f2ef', // the canvas every shot sits on
  },
  font: {
    // system stacks until you add your own licensed faces (load them in Root.tsx with @font-face)
    sans: 'system-ui, -apple-system, "Segoe UI", sans-serif',
    serif: 'Georgia, "Times New Roman", serif', // assistant replies in the app mock
  },
  // the mark: a 100x100 viewBox ring with a seat for the dot. The cursor character IS the dot: it lands in the seat.
  mark: {
    viewBox: '0 0 100 100',
    paths: ['M50 4a46 46 0 1 0 0 92a46 46 0 1 0 0-92Zm0 10a36 36 0 1 1 0 72a36 36 0 1 1 0-72Z'],
    dot: { cx: 64, cy: 38, r: 9 },
  },
  // music bed in public/ (not shipped; the film renders silent without it). The film clock runs on its tempo:
  // every scene boundary lands on a kick. offset: seconds into the file where the film's frame 0 sits (on a kick).
  music: { file: 'bed.wav', bpm: 116, offset: 0, volume: 0.62 },
} as const;
