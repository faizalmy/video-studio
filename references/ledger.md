# Ledger: rules learned from real reviews

Every rule here came from a cut a reviewer rejected or approved. Each entry has an ID, the rule, its scope
(which formats it binds), when it was learned, why, and what it replaced. When two rules disagree, the one
with the narrower scope wins inside that scope; otherwise the later one wins. The user's profile, brand file
and words in chat override any entry.

Scopes: `all`, `short`, `reel`, `promo`, `brand-film`, `showcase`, `guide`.

## Hard rules (read every time)

1. **Never render or export unless the user asked for it this turn.** After an edit, hand over the Studio
   preview and say what changed at which seconds. Draft stills for your own checks are fine. (H1)
2. **Paid calls need a yes first**: voice, music, sound or image generation, marketplace purchases. (H2)
3. **Content is visible by default.** Never gate text or a control on an animation finishing. Animate
   position, scale or blur on things already on screen; never start content at opacity 0. (H3)
4. **Brand text is copied, never written.** Taglines, headlines and product names come word for word from
   the brand's own site or docs, as listed in the brand file. Never invent, shorten or join two lines. (H4)
5. **Demo data is not content.** Names, numbers, rows and labels inside a product's demo UI are
   placeholders. Never narrate, caption, highlight or title a shot after them. Talk about the UI, the UX
   and the style instead. (H5)
6. **Trials go in a duplicate composition.** The approved composition stays pixel-identical; prove it with
   a still before and after. "Fix all" or "remove X" goes straight to the main one. (H6)
7. **Real UI, real geometry.** Show the product's real screens, captured from the real page. Measurements,
   sizes and callouts come from real DOM boxes, never eyeballed. When no capture exists yet, drawn placeholder
   UI is allowed for a draft or when the user asks: kept clearly plain, and replaced by the real capture
   before publishing. (H7)
8. **Frames the user names get rendered before you change them.** "Remove 3150" means: still frame 3150,
   name the shot, then edit. (H8)
9. **Re-renders keep the file name and overwrite.** No v2 copies, no archive pile. Bump a version only when
   the user says the last one was published. (H9)
10. **Check the reference's medium before planning.** A motion-graphics reference means a fully animated
    build, not a screen recording with overlays. (H10)
11. **Three.js and WebGL render on the GPU.** A project with `@remotion/three` gets
    `Config.setChromiumOpenGlRenderer("angle")` in `remotion.config.ts` before its first still, and any script
    that calls `openBrowser`, `renderMedia` or `renderStill` passes `chromiumOptions: { gl: "angle" }` (the
    config file does not reach scripts). Without it Chrome draws the scene in software: a 60 s reel took
    about 3 h instead of minutes (40 frames: 115 s, then 12 s with angle, same picture). Learned Dec 2026. (H11)

## Pace and motion (M)

- **M1** One move per narration fragment, about 2 s each, and every move ends in a visible result within 1 s.
  *Scope:* promo, short. *Learned:* 2026-10, porting a dense UI ad. *Why:* moves without a result read as
  decoration.
- **M2** Hold after every big move; a settled frame needs at least 1 beat before the next change, and a
  block or screen at least 3 beats (2 action, 1 hold) to be read. In voice-led cuts with no music grid, holds
  are in seconds: 1 beat is about 0.5 s. *Scope:* all. *Learned:* 2026-11.
  *Why:* "I could not see the block. Too fast." on half-beat cuts.
- **M3** When unsure, slower. A 60 s brand film at full music tempo felt too fast; half time (one story beat =
  two music beats) was right. Cutting it to 39 s was too fast and stretching to 93 s too slow; ~60 s held.
  *Scope:* brand-film. *Learned:* 2026-11.
- **M4** Guides are calm: long holds to read the screen, no beat-grid cuts, no sales lines. *Scope:* guide.
  *Learned:* 2026-10. *Why:* a guide cut like a promo was rejected as "not a guide".
- **M5** A second cut of a promo that was "too fast with too much sound, lost context" was rebuilt as a calm
  cut with fewer hits. *Scope:* promo. *Learned:* 2026-10.
- **M6** No spring overshoot on product UI; ease in and out. *Scope:* promo, showcase. *Learned:* 2026-10.
- **M7** One signature transition, not one transition repeated. The same wipe used seven times flattened a
  film. *Scope:* all. *Learned:* 2026-11.
- **M8** A lead element that is continuous (for example the logo's dot) must never vanish or re-enter; it
  flies from shot to shot. *Scope:* brand-film. *Learned:* 2026-11.
- **M9** Every movement on the beat when music leads: flights, fades, typing bursts. Typing runs as a fast
  burst on each kick then steady slow letters that never stop before the next kick. *Scope:* brand-film,
  reel. *Learned:* 2026-11. *Replaces:* free-timed typing.
- **M10** Use the rising-page wipe (next section's page rises over the last) between sections instead of
  hard cuts in a slow film. *Scope:* brand-film. *Learned:* 2026-11.
- **M11** Dead-looking is a fail on its own: a static frame with narration over it reads as broken. Every
  phrase gets a visible action. *Scope:* all. *Learned:* 2026-10.

## Camera (C)

- **C1** Screen how-to Shorts: flat screen, light push-ins, one framing per spoken step. A 3D plane that
  swung in at every cut read as "too much change". *Scope:* short. *Learned:* 2026-10. *Replaces:* fixed
  tilt with pushes, then tilt at every cut.
- **C2** Motion reels may swing cards in 3D, but only on the beat and as one panel. *Scope:* reel.
  *Learned:* 2026-11.
- **C3b** Tilted-plane block showcase: no depth of field (every blur value was rejected), held framings with a
  slow push instead of a camera that follows the cursor ("too fast"), and no dated end card (it goes stale).
  Sound obeys S1 there too: no tick per letter or swish per layer. *Scope:* showcase. *Learned:* 2026-10.
- **C3** UI showcases: a slow tilted camera with shallow depth of field is approved; wide shot shows shells
  only, parts build in zoomed shots. *Scope:* showcase. *Learned:* 2026-11.
- **C4** Logos stay flat: no extruded 3D spin, no wireframe logo, no logo over product UI. *Scope:*
  brand-film, all. *Learned:* 2026-11. *Why:* each read as hand-made and off-brand.
- **C5** Zoom product UI 2-3x on the part being talked about so its text is readable on a phone; move to the
  next spot every 2-4 s. *Scope:* short. *Learned:* 2026-10.

## Music and beat (B)

- **B1** Analyse the bed once (grid fit for BPM and phase, bars, hits, drop) and write every cut as a beat
  number, never a raw frame. Check each cut against the nearest onset; move any cut more than 1 frame off.
  *Scope:* promo, reel, brand-film. *Learned:* 2026-10.
- **B2** Give the bed's own events the big moves: drop opens a section, lift = reveal, break = the line,
  return = the cut ladder. *Scope:* promo. *Learned:* 2026-10.
- **B3** Music plays from frame 0; a muted intro and a full-screen field on frame 0 were both rejected.
  *Scope:* brand-film. *Learned:* 2026-11.
- **B4** Pick music from a licensed library; generated beds took many rounds and were dropped. Never
  splice or re-cut a track's beats ("the music is not good"); fit the film to the track. *Scope:* all.
  *Learned:* 2026-11. *Replaces:* generating beds.
- **B5** A kick bump (frame scale +0.8% decaying per kick) works in holds of a music-led film; never in
  still holds marked STILL. *Scope:* brand-film. *Learned:* 2026-11.
- **B6** Outside brand films, full-frame beat impacts (whole-frame scale or shake on a hit) stay at 3 or
  fewer per video; other beat accents move elements only. *Scope:* promo, reel, short. *Source:* shotcraft R4.
- **B7** An on-screen change lands within about 0.5 s of the narration word that names it. *Scope:* guide,
  short. *Learned:* 2026-09 (actions must land on their word); the 0.5 s tolerance is a QA default.

## Sound (S)

- **S1** Few hits: about 8 per 30 s, on the big moves only. A sound on every small animation was "too
  crowded". *Scope:* all. *Learned:* 2026-11.
- **S2** No cartoon or stock sounds (pops, sparkles, chimes, synth UI tones, glitch, typewriter clacks or
  bells; a quiet close-mic keyboard tick bed under typed text is fine in promos, trimmed to the typing); stock
  libraries read as "too common". *Scope:* all. *Learned:* 2026-10.
- **S3** No machine sounds (ratchets, servos) and no rising synth glide ("sounds like a zoom"). *Scope:* all.
  *Learned:* 2026-10/11.
- **S4** A brand film may drop click sounds entirely and keep only impacts and slams; the brand file says
  which set is allowed. *Scope:* brand-film. *Learned:* 2026-11.
- **S5** Pin every sound by its peak, not its start: `from = hit - peak_seconds * fps`. Measure each file's
  peak level and time before use. *Scope:* all. *Learned:* 2026-10.
- **S6** Prompting generators: name a concrete object ("mouse button press"), never "quiet" or "muted"
  (those came back near silent); say the length in words. *Scope:* all. *Learned:* 2026-10.

- **S7** Pin sounds only after picture lock, relative to a beat or a shot start, never absolute frames; keep
  the renderer's audio offset in its own constant. *Scope:* all. *Source:* shotcraft S3, S5.
- **S8** Levels: music bed about 0.3 under voice (ducked to 0.5-0.55 between lines), about 0.6 with no voice.
  *Scope:* all. *Learned:* 2026-10.

- **S9** With a voice, set levels by measurement above 200 Hz: voice about 9 to 10 dB over the music;
  at 15 one user lost the music. Lower the effect that covers a word, not the whole bed. For a mix baked to one file; S8 is for
  volumes set in Remotion. *Scope:* all. *Learned:* 2026-12. *Measured on one film, not yet reviewed by ear.*

## Voice (V)

- **V1** Regenerate a whole beat, never splice a re-generated sentence into a take: each call is a separate
  performance and the patch sounds like another voice. *Scope:* all. *Learned:* 2026-09.
- **V2** Generate warm: send the previous beat's last sentence as a primer in the same call, then cut it off.
  Cold starts sound like a different speaker. Applies to multi-beat voice; a Short voiced in one call has no
  previous beat and no primer. *Scope:* all. *Learned:* 2026-10.
- **V3** Verify every take with Whisper against the script, and also by ear: a word can transcribe right and
  still sound wrong. *Scope:* all. *Learned:* 2026-09/10.
- **V4** Fix a mispronounced brand word with IPA or a respelling from the brand file; if it fails twice,
  rephrase the sentence. A word right before the brand name can prime it wrong. *Scope:* all.
  *Learned:* 2026-09/10.
- **V9** Compare the take's word count with the script: the model can silently drop a sentence. *Scope:* all.
- **V5** Never pitch-shift a take to calm it; regenerate with a calmer tag. *Scope:* all. *Learned:* 2026-09.
- **V6** A regenerated beat keeps the old take's length; fill a shortfall with a few script words, not
  silence. In a record-first cut, moving later items up is fine. *Scope:* guide. *Learned:* 2026-09/10.
- **V7** Plan at about 155 words per minute with a short breath between sentences; never speed up voice or
  cursor to make a line fit, give it more room. *Scope:* guide, short. *Learned:* 2026-10.
- **V8** No dead air: more than ~1 s of action with nothing said means rewrite the line to describe the
  action as it happens. *Scope:* guide, short. *Learned:* 2026-10.

- **V10** Add silence only inside a real pause, never where the voice runs on; the script that cuts must check it.
  *Scope:* all. *Learned:* 2026-12. *Why:* "the quietest 10 ms" also exists in the middle of a phrase. A review caught one such
  hole that Whisper and a click test had passed.
- **V11** A "REGENERATE?" flag is a question, not a verdict: read the changed words before asking for a paid retake.
  *Scope:* all. *Learned:* 2026-12. *Why:* numbers written as digits flagged a take with every word right.
- **V12** A voice added to an animated film moves the film, not the voice: real word times in, pauses where the voice breathes,
  moves started a little earlier (`voice.md`, section 8). *Scope:* short. *Learned:* 2026-12. *Done once, not yet reviewed.*

## Words on screen and in the voice (W)

- **W1** Plain statements of fact. No rhetorical triples, no "exactly as it was", no opinion hooks, no scare
  clauses, no re-touring a feature an earlier beat showed. *Scope:* all. *Learned:* 2026-09.
- **W2** A video stands alone: never refer to other episodes, "this time", "last video" or the next one.
  *Scope:* all. *Learned:* 2026-09.
- **W3** Round catalogue counts down ("more than 500"); exact counts go stale. *Scope:* all.
  *Learned:* 2026-09.
- **W4** Hooks state what the footage proves. Never open on a made-up claim about what products usually do,
  and never reuse a hook formula across videos ("takes weeks to build" became a cliche in two uses).
  *Scope:* short. *Learned:* 2026-10/11.
- **W5** On-screen titles name the UI type ("Dashboard"), not the product's internal block name. *Scope:*
  reel, short. *Learned:* 2026-11.
- **W6** Every command shown on screen comes from public docs; a guide also shows the doc page. Show an install
  command only when the product has one. *Scope:* all (any format that shows a command). *Learned:* 2026-09.
- **W7** No em dashes in on-screen text or captions. *Scope:* all.
- **W8** In a voiced Short, break up a long run of short sentences: join pairs with and, so or but, each half still one fact with
  one picture. Narrows W1 for rhythm only. *Scope:* short. *Learned:* 2026-12. *Why:* nine short sentences in a row sounded
  generated; the user approved the joined version.

## Captions (K)

- **K1** Shorts (style now K4): big captions (about 104-128 px on 1080 wide), one line or two balanced lines,
  centred, placed at the emptiest height chosen inside the L4 safe area (usually its lower band, about
  y 1250-1440), one key word marked. Face and colours come from the brand file's Captions section; these
  are defaults only when it is silent. The frame 0 hook is its own title line; captions start with the voice.
  *Scope:* short. *Learned:* 2026-10. *Replaces:* a fixed lower-third spot, then a spot ~80% down that fell
  outside the safe area.
- **K2** Promos and brand films carry no captions; the voice or the music carries it. *Scope:* promo,
  brand-film. *Learned:* 2026-10.
- **K3** Reels and showcases: no running captions; a short title or slate only. Guides: subtitles as a file
  (srt), not burned in, unless the profile says so. *Scope:* reel, showcase, guide. *Default, not yet reviewed.*
- **K4** Every film with running captions uses the QR film's caption style: `WordCaptions` from
  `kits/object-handoff.tsx` at its own defaults, Avenir Next, said words regular grey `#8a8a8a`, the word being
  spoken bold white, the key word bold in the accent (lime `#c4fa41` unless the brand file names one) with its
  glowing underline (`glow`, `stage` set). Never all-white heavy captions, never weights or colours overridden
  to one value. Size 100 at top 300 as in the QR film; 92 or a regroup when a line passes 800 px. *Scope:* all.
  *Learned:* 2026-12-18 (user, on an all-white Inter 800 reel: "caption color should not white", "check qr film",
  "always use that caption style"). *Replaces:* K1's white heavy sans and any brand rule that kept key words white.

## Shorts strategy (P)

- **P1** Frame 0 is the product or the result, full screen, with the hook words already readable at phone
  size. No brand intro longer than 2-3 s. *Scope:* short. *Learned:* 2026-10/11.
- **P2** Lead with what viewers have not seen (the strangest result frame) AND a problem from the viewer's
  own world; the odd visual alone did not hold attention. *Scope:* short. *Learned:* 2026-10.
- **P3** Only pitch a Short you can defend: would a scroller stop, would a non-expert get it in 2 s, does it
  repeat a format already posted? *Scope:* short. *Learned:* 2026-10.
- **P4** Script from real reference videos: watch the whole reference at 1 fps, read full transcripts, map
  every move, then write your own lines on those moves. Never copy their sentences. If web research is not
  available, say so and ask the user for reference links; never skip the step. *Scope:* all.
  *Learned:* 2026-10.
- **P5** Take a reference's language (motion, pacing, energy), never its content, palette or copy.
  *Scope:* all.

## Look (L)

- **L1** Use the brand's own tokens (palette, type, radius) from its site, not colours that merely appear in
  its stylesheet (chart and warning hues are not brand colours). *Scope:* all. *Learned:* 2026-11.
- **L2** A product page assembled for the video must look like the product's own pages: keep a shell's own
  content and add below it; loose oversized cards on a bare page read as generic. *Scope:* all.
  *Learned:* 2026-10.
- **L3** Grain sits behind the UI, never over text. *Scope:* all.
- **L4** Text meant to be read is at least ~5% of frame height (captions) or ~3% (secondary), measured in
  final pixels. Vertical video keeps all text and key UI inside the safe area, defined here once: on
  1080x1920, y 220-1440 and x 140-940, which clears every platform's own overlays when cross-posting (scale
  it for other sizes). Check it on a still scaled to 360 px wide. *Scope:* all. *Source:* shotcraft Q11.
- **L5** No glow, bloom, saturated accent splash or gradient-filled type; emphasis is a tonal shift.
  *Scope:* all. *Source:* `taste.md`. *Exception (2026-12-17):* the object hand-off style, at the user's request: one
  strong accent and short light on live things only, as in `styles/object-handoff.md`, Colour and Light. Gradient type,
  halos behind objects and glowing cards stay out there too.
- **L6** Centred means verified centred (zoom the still), and nothing readable is clipped by a crop, mask or
  frame edge. *Scope:* all. *Source:* `taste.md`.

## Reference match (X)

How to do it: `reference-match.md`. These come from one measured rebuild, not from a reviewed cut yet.

- **X1** Asked to match a reference, "same" is the bar, not "inspired by". Hand over a side-by-side and scores next
  to a compression ceiling, and say plainly whether it is identical. *Scope:* all. *Learned:* 2026-12.
  *Why:* a close-looking rebuild with no comparison cannot be judged.
- **X2** Score the delivered video file on every frame, with and without blur. *Scope:* all. *Learned:* 2026-12.
  *Why:* the blurred score alone looked finished (0.979) while fine detail was not (0.914).
- **X3** Measure before adjusting, and never present a fitted number as a check; test on frames left out of the fit.
  *Scope:* all. *Learned:* 2026-12.
- **X4** Look for the rule behind a motion (a size, a gap, a count) before keyframing it. *Scope:* all.
  *Learned:* 2026-12. *Why:* labels that seemed to fade were switching on at a 16 px gap.
- **X5** Stop at the detail the reference's compression kept; list what still differs instead of guessing it.
  *Scope:* all. *Learned:* 2026-12.
- **X6** An exact rebuild is a private test. What gets published uses the user's own page, copy and palette (P5).
  *Scope:* all. *Learned:* 2026-12.
- **X7** A style read off a reference is a guess until a few seconds of it are rebuilt and compared. Then test it on an
  unrelated topic before calling it reusable. *Scope:* all. *Learned:* 2026-12. *Why:* a rebuild corrected four values
  that careful frame reading had got wrong, and the topic test found missing rules and a script crash.

## Process (R)

- **R1** Preview first, always: the user reviews in Studio before any render. *Scope:* all.
  *Learned:* 2026-10.
- **R2** Reports are short: what changed and where. Fix only what a viewer would notice. *Scope:* all.
  *Learned:* 2026-09.
- **R3** Reusable code goes into the skill the day it works; project media is throwaway after publishing.
  *Scope:* all. *Learned:* 2026-09.
- **R4** Before asking a setup question, check earlier projects for the answer. *Scope:* all.
  *Learned:* 2026-10.
- **R5** Relay a review subagent's findings only after checking each against the frames and the current
  file. *Scope:* all. *Learned:* 2026-11.
- **R6** Deterministic frames: no `Date.now()` or `Math.random()`, seeded noise only; a frame rendered twice
  is byte-identical. *Scope:* all.
