import React from 'react';

// A neutral stand-in for card-dark.png / card-light.png, drawn from the measured geometry itself so the overlay can
// never disagree with the UI under it: the stage is the card, the first tour layer its inner panel, every child
// rect a leaf (dot, avatar, text line, chip, button) or, when it has a tour layer's size, a copy of that layer.
// Used while inspect.json says "placeholder": true; capture.py writes a real capture and drops the flag.
type Rect = { x: number; y: number; w: number; h: number };
type Kid = Rect & { radius: string };
export type PLayer = { box: Rect; border?: number; children: Kid[] };

const THEME = {
  dark: { card: '#141414', panel: '#1c1c1c', line: '#2a2a2a', faint: '#3a3a3a', muted: '#8a8a8a' },
  light: { card: '#fafafa', panel: '#ffffff', line: '#e5e5e5', faint: '#e5e5e5', muted: '#a3a3a3' },
};

export const PlaceholderCard: React.FC<{ theme: 'dark' | 'light'; world: { w: number; h: number }; stage: Rect; layers: PLayer[]; bg: string; radius?: number }> = ({ theme, world, stage, layers, bg, radius = 0 }) => {
  const c = THEME[theme];
  const at = (r: Rect): React.CSSProperties => ({ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, boxSizing: 'border-box' });
  const same = (a: Rect, b: Rect) => Math.abs(a.w - b.w) < 0.6 && Math.abs(a.h - b.h) < 0.6;
  const out: React.ReactNode[] = [];
  const draw = (l: PLayer, dx: number, dy: number, depth: number) => {
    for (const k of l.children) {
      const r = { x: k.x + dx, y: k.y + dy, w: k.w, h: k.h };
      const m = depth < 6 ? layers.find((n) => n !== l && same(n.box, k)) : undefined;
      const key = out.length;
      if (m) {
        if ((m.border ?? 0) > 0) out.push(<div key={key} style={{ ...at(r), border: `1px solid ${c.line}`, borderRadius: k.radius }} />);
        draw(m, r.x - m.box.x, r.y - m.box.y, depth + 1);
      } else if (k.w <= 12 && k.h <= 12) out.push(<div key={key} style={{ ...at(r), borderRadius: k.radius, background: c.muted }} />);
      else if (k.h <= 40 && Math.abs(k.w - k.h) < 2) out.push(<div key={key} style={{ ...at(r), borderRadius: k.radius, background: c.faint }} />);
      else if (k.h <= 20) out.push(<div key={key} style={{ ...at({ x: r.x, y: r.y + r.h / 2 - 4, w: r.w, h: 8 }), borderRadius: 4, background: c.faint }} />);
      else out.push(
        <div key={key} style={{ ...at(r), border: `1px solid ${c.line}`, borderRadius: k.radius, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: Math.min(96, r.w * 0.4), height: 8, borderRadius: 4, background: c.faint }} />
        </div>,
      );
    }
  };
  const top = layers[0];
  if (top) draw(top, 0, 0, 0);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: world.w, height: world.h, background: bg, borderRadius: radius, overflow: 'hidden' }}>
      <div style={{ ...at(stage), borderRadius: 16, background: c.card, border: `1px solid ${c.line}` }} />
      {top && <div style={{ ...at(top.box), borderRadius: 12, background: c.panel }} />}
      {out}
    </div>
  );
};
