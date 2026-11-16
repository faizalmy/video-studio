// wander.ts: wander(t, a), a camera that never quite stops: a slow drift in x, y, scale and rotation on sine periods that
// never line up, so it never visibly loops. Args: t (frames), a (amount, 1 = 9 px / 0.7% / 0.25 deg at most).
// Returns {x, y, s, r}. Card: wander-drift. Offset t per scene (t + n * 90) so cuts do not repeat the same drift.
export const wander = (t: number, a = 1) => {
  const w = (p: number, ph: number) => Math.sin((t / p) * Math.PI * 2 + ph);
  return { x: 9 * a * w(233, 0.4), y: 7 * a * w(307, 1.9), s: 1 + 0.007 * a * w(271, 2.7), r: 0.25 * a * w(389, 0.9) };
};

// usage: const d = wander(frame); transform: `translate(${d.x}px, ${d.y}px) scale(${d.s}) rotate(${d.r}deg)`
