// Tilted-plane cut of one UI block: the live block fills the frame on a tilted plane, the camera holds each framing
// and drifts slowly, and words only appear on their own cards (black in dark, white in light), typed in spaced
// capitals with a block cursor. Pieces of the take play between the cards (beats.segments), then the brand end card.
// The take is a recording (public/<slug>/take.mp4, `video: true`) or, by default, the drawn PlaceholderBlock.
import React from 'react';
import { AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, getRemotionEnvironment, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { BRAND } from './brand';
import { Mark } from './Mark';
import { PlaceholderBlock, type Ev } from './PlaceholderBlock';

export const FPS = 60;
export const END_CARD = 3.2;
const STAGE = { w: 1920, h: 1080 };
// the take's own page ground per theme, so the plane's edges melt into the frame; ink is the caption colour on it
// CARD is the title card ground and the dip between pieces, CINK its type: black cards in dark, white in light
const GROUND = { dark: { BG: '#0a0a0a', INK: '#f5f5f4', CARD: '#000000', CINK: '#f2f2f2' }, light: { BG: '#ffffff', INK: '#0a0a0a', CARD: '#ffffff', CINK: '#0a0a0a' } };
const MOVE = 1.6; // s per camera move: slow push-ins
const FADE = 0.12; // s, each take piece dips through the card colour, short so a run of close-ups cuts briskly
export const CLICK = 'sfx/click.wav'; // a soft real tap on each click of the take
const PEAK = 0.04; // s from file start to the hit in the sfx one-shots, so each lands on its frame
// No depth of field: every blur value tried on this format was rejected (ledger C3b).

export type Seg = { card: string; d: number } | { take: [number, number]; cap?: string }; // cap: the UI/UX point this piece shows
type Shot = { t: number; c: [number, number]; s: number; rx?: number; ry?: number; rz?: number; cut?: boolean }; // cut: lands at once, hidden by the dip
// a layer's own sound, pinned to the action that opens or closes it: events[e].t + dt
type Sfx = { e: number; dt?: number; s: string; v: number };
type Beats = { take: [number, number]; shots: Shot[]; segments: Seg[]; sfx?: Sfx[] };
export type Props = { slug: string; bgm: boolean; video?: boolean; theme?: 'dark' | 'light'; captions?: boolean; events?: Ev[]; beats?: Beats; audio?: string[] };

export const segLen = (s: Seg) => ('card' in s ? s.d : s.take[1] - s.take[0]);

const ease = Easing.bezier(0.45, 0, 0.2, 1);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const camAt = (shots: Shot[], t: number) => {
  let cur = { ...shots[0], rx: shots[0].rx ?? 0, ry: shots[0].ry ?? 0, rz: shots[0].rz ?? 0 };
  let since = shots[0].t;
  for (let i = 1; i < shots.length; i++) {
    const sh = shots[i];
    if (t < sh.t) break;
    const k = sh.cut ? 1 : ease(Math.min(1, (t - sh.t) / MOVE));
    cur = {
      t: sh.t,
      c: [lerp(cur.c[0], sh.c[0], k), lerp(cur.c[1], sh.c[1], k)],
      s: Math.exp(lerp(Math.log(cur.s), Math.log(sh.s), k)),
      rx: lerp(cur.rx, sh.rx ?? 0, k), ry: lerp(cur.ry, sh.ry ?? 0, k), rz: lerp(cur.rz, sh.rz ?? 0, k),
    };
    since = sh.t;
  }
  // a slow push while a framing holds, so no shot is ever dead still
  return { ...cur, s: cur.s * (1 + 0.012 * Math.max(0, t - since)) };
};

// spaced capitals typed on, a block cursor blinking at the end
const Card: React.FC<{ text: string; t: number; d: number; bg: string; ink: string }> = ({ text, t, d, bg, ink }) => {
  const n = Math.min(text.length, Math.floor(t * 24));
  const typing = n < text.length;
  const on = typing || Math.floor(t * 2.2) % 2 === 0;
  const out = interpolate(t, [d - 0.2, d], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: bg, alignItems: 'center', justifyContent: 'center', opacity: out }}>
      <div style={{ fontFamily: BRAND.font.mono, fontSize: 40, letterSpacing: '0.16em', color: ink, display: 'flex', alignItems: 'center' }}>
        <span>{text.slice(0, n)}</span>
        <span style={{ display: 'inline-block', width: 22, height: 44, marginLeft: 10, background: ink, opacity: on ? 1 : 0 }} />
      </div>
    </AbsoluteFill>
  );
};

// the brand end card: mark and name settle in (visible from the first frame), the verbatim tagline under them
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const k = Easing.bezier(0.22, 1, 0.36, 1)(Math.min(1, f / (0.9 * FPS)));
  const { ground, paper, muted } = BRAND.palette;
  return (
    <AbsoluteFill style={{ background: ground, alignItems: 'center', justifyContent: 'center', gap: 36, fontFamily: BRAND.font.sans }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 32, transform: `translateY(${(1 - k) * 18}px) scale(${0.96 + 0.04 * k})` }}>
        <Mark size={120} ink={paper} />
        <span style={{ fontSize: 96, fontWeight: 600, color: paper, letterSpacing: '-0.02em' }}>{BRAND.name}</span>
      </div>
      <div style={{ fontSize: 36, color: muted, transform: `translateY(${(1 - k) * 10}px)` }}>{BRAND.tagline}</div>
    </AbsoluteFill>
  );
};

export const BlockCut: React.FC<Props> = ({ slug, bgm, video = false, theme = 'dark', captions = true, events = [], beats, audio = [] }) => {
  const { BG, INK, CARD, CINK } = GROUND[theme];
  const f = useCurrentFrame();
  const t = f / FPS;
  if (!beats) return null;
  const [TW, TH] = beats.take;
  const has = (src: string) => audio.includes(src);

  // where the output clock sits in the edit list
  let seg: Seg | null = null, local = 0, at = 0;
  for (const s of beats.segments) {
    const d = segLen(s);
    if (t < at + d) { seg = s; local = t - at; break; }
    at += d;
  }
  const cutEnd = beats.segments.reduce((a, s) => a + segLen(s), 0);

  // sound: the take's own clicks inside each take piece, plus each layer's own sound (beats.sfx). No tick per
  // letter on the cards and no sound per hover: the count stays within the sound budget (ledger S1, C3b).
  const sfx: { at: number; src: string; v: number }[] = [];
  let o = 0;
  for (const s of beats.segments) {
    if ('take' in s) {
      for (const e of events) {
        if (e.t < s.take[0] || e.t >= s.take[1]) continue;
        const x = o + e.t - s.take[0];
        if (e.kind === 'click') sfx.push({ at: x, src: CLICK, v: 0.6 });
        if (e.kind === 'grab') sfx.push({ at: x - PEAK, src: 'sfx/grab.wav', v: 0.5 });
        if (e.kind === 'drop') sfx.push({ at: x - PEAK, src: 'sfx/drop.wav', v: 0.55 });
      }
      for (const l of beats.sfx ?? []) {
        const lt = (events[l.e]?.t ?? -1) + (l.dt ?? 0);
        if (lt >= s.take[0] && lt < s.take[1]) sfx.push({ at: o + lt - s.take[0] - PEAK, src: `sfx/${l.s}`, v: l.v });
      }
    }
    o += segLen(s);
  }

  let body: React.ReactNode = null;
  if (seg && 'card' in seg) body = <Card text={seg.card} t={local} d={seg.d} bg={CARD} ink={CINK} />;
  else if (seg) {
    const tt = seg.take[0] + local;
    const d = seg.take[1] - seg.take[0];
    const cam = camAt(beats.shots, tt);
    const fade = Math.min(1, local / FADE, (d - local) / FADE);
    const on = Math.min(1, Math.max(0, (local - 0.3) / 0.3), Math.max(0, (d - local - 0.1) / 0.25));
    body = (
      <AbsoluteFill style={{ background: BG, perspective: 2200, opacity: Math.max(0, fade) }}>
        <div style={{ position: 'absolute', inset: 0, transformOrigin: '50% 50%', transformStyle: 'preserve-3d',
          transform: `rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) rotateZ(${cam.rz}deg)` }}>
          <div style={{ position: 'absolute', left: STAGE.w / 2 - cam.c[0] * cam.s, top: STAGE.h / 2 - cam.c[1] * cam.s, width: TW, height: TH,
            transform: `scale(${cam.s})`, transformOrigin: '0 0' }}>
            {video ? (
              <OffthreadVideo src={staticFile(`${slug}/${getRemotionEnvironment().isRendering ? 'take.mp4' : 'take-proxy.mp4'}`)}
                startFrom={Math.round(seg.take[0] * FPS)} muted style={{ position: 'absolute', left: 0, top: 0, width: TW, height: TH }} />
            ) : (
              <PlaceholderBlock t={tt} events={events} theme={theme} />
            )}
          </div>
        </div>
        {/* the UI/UX point of this piece: the frame's bottom feathers into a band and the line sits fixed at bottom
            centre, so it never covers what the cursor is working on */}
        {captions && seg.cap && (
          <>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 260,
              background: `linear-gradient(to bottom, transparent, ${BG}e6 55%, ${BG} 100%)` }} />
            <div style={{ position: 'absolute', left: STAGE.w / 2, bottom: 58, transform: `translateX(-50%) translateY(${(1 - on) * 10}px)`, opacity: 0.25 + 0.75 * on,
              color: INK, fontFamily: BRAND.font.sans, fontSize: 42, fontWeight: 600, letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>{seg.cap}</div>
          </>
        )}
        {/* depth: the far edges fall off into the page ground */}
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 70% at 50% 55%, transparent 55%, ${BG} 100%)` }} />
      </AbsoluteFill>
    );
  }

  // each take piece is its own Sequence so OffthreadVideo seeks from the piece's start
  let acc = 0;
  const pieces = beats.segments.map((s, i) => {
    const from = acc; acc += segLen(s);
    return { s, i, from };
  });

  return (
    <AbsoluteFill style={{ background: CARD }}>
      {pieces.map(({ s, i, from }) => (
        <Sequence key={i} from={Math.round(from * FPS)} durationInFrames={Math.max(1, Math.round(segLen(s) * FPS))}>
          {seg === s ? body : null}
        </Sequence>
      ))}
      <Sequence from={Math.round(cutEnd * FPS)}>
        <EndCard />
      </Sequence>
      {sfx.filter((s) => has(s.src)).map((s, i) => (
        <Sequence key={`s${i}`} from={Math.max(0, Math.round(s.at * FPS))} durationInFrames={FPS * 2}>
          <Audio src={staticFile(s.src)} volume={s.v} />
        </Sequence>
      ))}
      {bgm && has(BRAND.music.file) && (
        <Audio src={staticFile(BRAND.music.file)} volume={(fr) => BRAND.music.volume * interpolate(fr / FPS, [0, 0.6, cutEnd - 0.4, cutEnd + 0.4], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />
      )}
    </AbsoluteFill>
  );
};
