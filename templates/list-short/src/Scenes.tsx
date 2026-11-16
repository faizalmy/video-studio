// A list Short: hook deck, one round per item, close. Every move is anchored to a word of the voice through
// words(n).at("phrase"), so a script change fails the build instead of leaving a move floating.
// Safe area for cross-posting: all content inside y 220-1440 and x 140-940 (captions at most 800 px wide).
import {AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame} from "remotion";
import {BRAND} from "./brand";
import {BEATS, beatFrames, beatSay, beatWords, words} from "./beat";
import {Capture, captureHeight, clipSize, CommandBar, done, DropOut, type Hit, INK, type Key, lastFrame, type Line, Lines, pointerSfx, ramp, Sfx, step, Surface, Wipe} from "./Kit";
import {Mark} from "./Mark";

type W = ReturnType<typeof words>;

// Keys must run strictly forward in time; estimated word times can bunch up, so later keys are nudged one frame on.
const mono = (keys: Key[]): Key[] => keys.reduce<Key[]>((a, k) => [...a, a.length && k[0] <= a[a.length - 1][0] ? [a[a.length - 1][0] + 1, k[1], k[2]] : k], []);

type Card = {name: string; at: (w: W, body: number) => number; keys: (w: W, from: number, to: number) => Key[]};
type Round = {n: number; first: string; title: string; titleAt: string; cmd: string; bodyAt: string; name: string; cards: Card[]};

// Cards fill a 940 x 740 box.
const BOX_W = 940;
const BOX_H = 740;
const fit = (name: string) => {
  const [cw, ch] = clipSize(name);
  return Math.min(BOX_W, (BOX_H * cw) / ch);
};

const Hide: React.FC<{until: number; children: React.ReactNode}> = ({until, children}) => (useCurrentFrame() < until ? <>{children}</> : null);

// Karaoke caption: the spoken sentence in chunks of up to four words, the word being said on an ink bar, said words in
// ink, words still to come pale. Word times come from the voice (estimates until it exists).
const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
// Whisper writes some spoken words as digits; map them here, e.g. {fortyfour: "44"}.
const ALIAS: Record<string, string> = {};
// Each word of the beat's script with its spoken start and end frame.
const align = (n: number) => {
  const ws = beatWords(n);
  let j = 0;
  return beatSay(n).split(" ").map((text) => {
    // match one word, two joined ("back end" for "backend"), or a digit alias
    const want = ALIAS[clean(text)] ?? clean(text);
    let k = j;
    let len = 1;
    for (; k < ws.length; k++) {
      if (ws[k][0] === want) break;
      if (k + 1 < ws.length && ws[k][0] + ws[k + 1][0] === want) {
        len = 2;
        break;
      }
    }
    if (k < ws.length) j = k + len;
    const hit = ws[Math.min(k < ws.length ? k : j - 1, ws.length - 1)];
    const last = ws[Math.min(k < ws.length ? k + len - 1 : j - 1, ws.length - 1)];
    return {text, s: Math.round(hit[1] * 30), e: Math.round(last[2] * 30)};
  });
};
const Caption: React.FC<{n: number; from: number; top: number}> = ({n, from, top}) => {
  const t = useCurrentFrame();
  const toks = align(n);
  const chunks: (typeof toks)[] = [[]];
  toks.forEach((x) => {
    const c = chunks[chunks.length - 1];
    c.push(x);
    if (c.length === 4 || /[.,]$/.test(x.text)) chunks.push([]);
  });
  // A lone last word joins the chunk before it.
  chunks.forEach((c, i) => {
    if (c.length === 1 && i && chunks[i - 1].length && chunks[i - 1].length < 5 && !/[.,]$/.test(chunks[i - 1][chunks[i - 1].length - 1].text)) {
      chunks[i - 1].push(...c.splice(0));
    }
  });
  const live = chunks.filter((c) => c.length && c[0].s >= from - 2);
  const at = live.filter((c) => t >= c[0].s - 3).pop();
  if (!at || t < from) return null;
  const pop = ramp(t, at[0].s - 3, at[0].s + 5);
  return (
    <div style={{position: "absolute", left: 140, right: 140, top, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "6px 0", transform: `translateY(${(1 - pop) * 14}px)`, opacity: pop}}>
      {at.map((x, i) => {
        const on = t >= x.s && (i === at.length - 1 || t < at[i + 1].s);
        return (
          <span key={i} style={{fontSize: 64, fontWeight: 700, letterSpacing: "-0.025em", lineHeight: 1.15, padding: "2px 14px 6px", borderRadius: 14, background: on ? INK : "transparent", color: on ? BRAND.palette.surface : t >= x.s ? INK : BRAND.palette.muted}}>
            {x.text.replace(/[.,]$/, "")}
          </span>
        );
      })}
    </div>
  );
};

// One round: title card (ordinal, name, install command), then the item name, one big capture per phrase, and the
// voice as a highlighted caption.
const RoundScene =
  (r: Round): React.FC =>
  () => {
    const w = words(r.n);
    const t = useCurrentFrame();
    const end = beatFrames(r.n);
    const body = w.at(r.bodyAt);
    const froms = r.cards.map((c, i) => (i ? c.at(w, body) : body));
    const tos = froms.map((_, i) => (i < froms.length - 1 ? froms[i + 1] : end));
    const keys = r.cards.map((c, i) => mono(c.keys(w, froms[i], tos[i])));
    const headTop = 236;
    const boxTop = 400;
    return (
      <Surface>
        <DropOut at={end - 9}>
          <Hide until={body}>
            <DropOut at={body - 8}>
              <Lines top={680} lines={[{text: r.first, at: 0, bold: true, size: 132}, {text: r.title, at: w.at(r.titleAt), size: 88, gap: 4}]} />
              <CommandBar cmd={r.cmd} at={w.at(r.titleAt, {end: true}) - 6} top={960} size={31} />
            </DropOut>
          </Hide>
          {t >= body && (
            <>
              <Lines top={headTop} lines={[{text: r.name, at: body, bold: true, size: 108, gap: 3}]} />
              {r.cards.map((c, i) => {
                const width = fit(c.name);
                return <Capture key={c.name} name={c.name} width={width} top={boxTop + (BOX_H - captureHeight(c.name, width)) / 2} from={froms[i]} to={tos[i]} keys={keys[i]} />;
              })}
            </>
          )}
          <Caption n={r.n} from={body} top={boxTop + BOX_H + 44} />
        </DropOut>
        <Wipe end={end} />
        <Sfx
          hits={[
            [w.at(r.titleAt, {end: true}) - 6, "swish", 0.2],
            ...froms.map((f, i): Hit => [f, "swish", i ? 0.22 : 0.34]),
            ...r.cards.flatMap((c, i) => pointerSfx(c.name, keys[i])),
            [end - 6, "swish", 0.16],
          ]}
        />
      </Surface>
    );
  };

// Placeholder items. Each anchor string must be words the voice says (see beats.ts).
const ROUNDS: Round[] = [
  {
    n: 2, name: "Sortable List", first: "First", title: "the sortable list", titleAt: "the sortable", cmd: BRAND.command, bodyAt: "drag a row",
    cards: [{
      name: "rows", at: (_, b) => b,
      keys: (w, from, to) => [
        [from, 0],
        [w.at("drag a row") + 6, step("rows", "press")],
        [w.at("move it", {end: true}) + 4, done("rows", "drop")],
        [to - 10, lastFrame("rows")],
      ],
    }],
  },
  {
    n: 3, name: "Search Bar", first: "Second", title: "the search bar", titleAt: "the search", cmd: BRAND.command, bodyAt: "type a word",
    cards: [{
      name: "search", at: (_, b) => b,
      keys: (w, from, to) => [[from, 0], [w.at("type a word"), done("search", "focus")], [w.at("filters"), done("search", "typed")], [to - 10, lastFrame("search")]],
    }],
  },
  {
    n: 4, name: "Settings Panel", first: "Third", title: "the settings panel", titleAt: "the settings", cmd: BRAND.command, bodyAt: "flip a switch",
    cards: [{
      name: "settings", at: (_, b) => b,
      keys: (w, from, to) => [[from, 0], [w.at("flip a switch") + 6, done("settings", "on-1")], [w.at("the change"), done("settings", "on-2")], [to - 10, lastFrame("settings")]],
    }],
  },
];

// The deck: all items land as a fanned stack by frame 0, the top card keeps working.
const DECK: {name: string; width: number; dx: number; dy: number; rot: number}[] = [
  {name: "settings", width: 560, dx: -150, dy: -60, rot: -7},
  {name: "search", width: 600, dx: 140, dy: -20, rot: 6},
  {name: "rows", width: 760, dx: 0, dy: 50, rot: 0},
];
// top: the opening sentence, all on screen from frame 0 (a scroll stop needs the whole promise), the spoken word on
// an ink bar like the body caption. bottom: the second sentence, building as it is said.
type Hook = {n: number; top: [string, number, boolean?][]; bottom: (w: W) => Line[]};
const HOOK: Hook = {
  n: 1,
  top: [["Three interface pieces", 80, true], ["you do not need", 68], ["to build from scratch", 68]],
  bottom: (w) => [{text: "Each one is free, and", at: w.at("each one"), size: 60, weight: 600}, {text: "one command adds it", at: w.at("one command"), bar: true, size: 66}],
};
const HookText: React.FC<{n: number; lines: Hook["top"]; top: number}> = ({n, lines, top}) => {
  const t = useCurrentFrame();
  const toks = align(n);
  let k = 0;
  return (
    <div style={{position: "absolute", left: 60, right: 60, top, display: "flex", flexDirection: "column", alignItems: "center", gap: 2}}>
      {lines.map(([text, size, bold], li) => (
        <div key={li} style={{display: "flex", justifyContent: "center", whiteSpace: "nowrap"}}>
          {text.split(" ").map((word, wi) => {
            const x = toks[k];
            const nx = toks[k + 1];
            k++;
            const on = t >= x.s && (!nx || t < nx.s) && t < x.e + 8;
            return (
              <span key={wi} style={{fontSize: size, fontWeight: bold ? 800 : 700, letterSpacing: "-0.03em", lineHeight: 1.12, padding: `0 ${size * 0.13}px ${size * 0.06}px`, borderRadius: size * 0.16, background: on ? INK : "transparent", color: on ? BRAND.palette.surface : INK}}>
                {word}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
const rise = (t: number, at: number) => ramp(t, at, at + 14, Easing.bezier(0.22, 1, 0.36, 1));
const HookDeck: React.FC = () => {
  const h = HOOK;
  const w = words(h.n);
  const t = useCurrentFrame();
  const end = beatFrames(h.n);
  const deckAt = -40; // the deck has landed by frame 0, so the first frame shows every item
  // The top card moves from frame 4: a row is dragged and dropped.
  const top: Key[] = [[0, done("rows", "start")], [4, step("rows", "press")], [44, done("rows", "drop")], [64, lastFrame("rows")]];
  return (
    <Surface>
      <DropOut at={end - 9}>
        <div style={{position: "absolute", left: 0, right: 0, top: 226, display: "flex", justifyContent: "center"}}>
          <Mark size={88} />
        </div>
        <HookText n={h.n} lines={h.top} top={326} />
        {DECK.map((d, i) => {
          const at = deckAt + i * 4;
          if (t < at) return null;
          const p = rise(t, at);
          const ht = captureHeight(d.name, d.width);
          const y = 905 - ht / 2 + d.dy;
          return (
            <AbsoluteFill key={d.name} style={{transform: `translate(${d.dx}px, ${(1 - p) * 1600}px) rotate(${d.rot * p}deg)`, transformOrigin: `540px ${y + ht / 2}px`}}>
              <Capture name={d.name} width={d.width} top={y} from={0} keys={d.name === "rows" ? top : [[0, 0], [1, 0]]} slideIn={false} cursor={d.name === "rows"} />
            </AbsoluteFill>
          );
        })}
        <Lines top={1250} sync={w} lines={h.bottom(w)} />
      </DropOut>
      <Wipe end={end} first />
      <Sfx hits={[[1, "swish", 0.26], ...pointerSfx("rows", top), [h.bottom(w)[1].at, "snap", 0.38], [end - 6, "swish", 0.16]]} />
    </Surface>
  );
};

// Close: the mark, the promise again, the command, and who owns the code.
const Close: React.FC = () => {
  const w = words(5);
  return (
    <Surface>
      <div style={{position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center"}}>
        <Mark size={190} />
      </div>
      <Lines
        top={740}
        sync={w}
        lines={[
          {text: "All three are free", at: w.at("all three"), bold: true, size: 98},
          {text: `on ${BRAND.domain}`, at: w.at("on your site"), bold: true, size: 72},
          {text: "One command adds each one", at: w.at("one command"), size: 52},
          {text: "The code is yours to change", at: w.at("and the code"), size: 52},
        ]}
      />
      <Wipe />
      <Sfx hits={[[1, "logo-hit", 0.55]]} />
    </Surface>
  );
};

export const SCENES: Record<number, React.FC> = {1: HookDeck, 5: Close};
ROUNDS.forEach((r) => (SCENES[r.n] = RoundScene(r)));

export const MAIN_FRAMES = BEATS.reduce((a, b) => a + beatFrames(b.n), 0);
const pad = (n: number) => String(n).padStart(2, "0");

// Voice per beat from public/voice/01.wav..., bed from public/bed.wav; both only when their BRAND.audio flag is on.
export const Main: React.FC = () => {
  const at = BEATS.reduce<number[]>((a, b) => [...a, a[a.length - 1] + beatFrames(b.n)], [0]);
  return (
    <AbsoluteFill>
      {BEATS.map((b, i) => {
        const Scene = SCENES[b.n];
        return (
          <Sequence key={b.n} from={at[i]} durationInFrames={beatFrames(b.n)}>
            <Scene />
            {BRAND.audio.voice && <Audio src={staticFile(`voice/${pad(b.n)}.wav`)} />}
          </Sequence>
        );
      })}
      {BRAND.audio.bed && <Audio src={staticFile("bed.wav")} volume={BRAND.bedVolume} />}
    </AbsoluteFill>
  );
};
