// typed.tsx: Typed, text typing in at a steady rate. Give `end` and the speed is solved so the text fills start..end
// exactly (two beats: end = start + 2 * clock.T); or give cps. Props: text, start, end, cps, caret, caretColor.
// Card: typed-on-beat. Layout is reserved for the whole text, so wrapped lines never hop while typing.
import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export const Typed: React.FC<{ text: string; start: number; end?: number; cps?: number; caret?: boolean; caretColor?: string }> = ({
  text, start, end, cps = 28, caret = true, caretColor = '#121311',
}) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rate = end !== undefined && end > start ? text.length / ((end - start) / fps) : cps;
  const n = Math.max(0, Math.min(text.length, Math.floor(((fr - start) / fps) * rate)));
  const done = n >= text.length;
  const on = fr >= start && (!done || Math.floor(fr / Math.round(fps / 2)) % 2 === 0);
  return (
    <span>
      {text.slice(0, n)}
      {caret ? <span style={{ display: 'inline-block', width: 3, height: '1em', marginLeft: 3, marginRight: -6, verticalAlign: '-0.12em', borderRadius: 2, background: caretColor, opacity: on ? 1 : 0 }} /> : null}
      <span style={{ visibility: 'hidden' }}>{text.slice(n)}</span>
    </span>
  );
};
