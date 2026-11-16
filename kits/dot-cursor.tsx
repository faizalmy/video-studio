// dot-cursor.tsx: Dot, a round cursor that never becomes an arrow. It stretches along fast moves, squashes on a press with
// one thin ring, and turns into a caret bar to type. Props: x, y (centre, parent px), size, vx, vy (px per frame, from
// velocity() in polish.tsx), pose ('rest' | 'press' | 'caret'), ring (0..1 press ring progress), ink, paper.
// Card: dot-cursor. Use when the brand's mark is a dot; otherwise use pointer.tsx.
import React from 'react';

export type Pose = 'rest' | 'press' | 'caret';

export const Dot: React.FC<{
  x: number; y: number; size?: number; vx?: number; vy?: number; pose?: Pose; ring?: number; ink?: string; paper?: string;
}> = ({ x, y, size = 26, vx = 0, vy = 0, pose = 'rest', ring = -1, ink = '#0a0a0a', paper = '#ffffff' }) => {
  const speed = Math.hypot(vx, vy);
  const stretch = Math.min(0.9, speed / 40);
  const angle = (Math.atan2(vy, vx) * 180) / Math.PI;
  let sx = 1 + stretch;
  let sy = 1 - stretch * 0.45;
  let w = size;
  let h = size;
  let r = size / 2;
  if (pose === 'press') {
    sx = 1.35;
    sy = 0.7;
  }
  if (pose === 'caret') {
    w = size * 0.2;
    h = size * 1.5;
    r = w / 2;
    sx = 1;
    sy = 1;
  }
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, pointerEvents: 'none' }}>
      {ring >= 0 && ring <= 1 && (
        <div style={{
          position: 'absolute', left: -size * (0.6 + ring * 0.9), top: -size * (0.6 + ring * 0.9),
          width: size * (1.2 + ring * 1.8), height: size * (1.2 + ring * 1.8), boxSizing: 'border-box',
          borderRadius: '50%', border: `2px solid ${ink}`, opacity: 0.55 * (1 - ring),
        }} />
      )}
      <div style={{
        position: 'absolute', left: -w / 2, top: -h / 2, width: w, height: h, borderRadius: r, background: ink,
        boxShadow: `0 0 0 2.5px ${paper}`, // a paper rim so the dot reads on ink-coloured UI
        transform: `rotate(${pose === 'rest' ? angle : 0}deg) scale(${sx}, ${sy})`,
      }} />
    </div>
  );
};
