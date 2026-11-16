# Engines: which tool builds the video

Remotion is the default for every format in this skill. Switch only when the user asks, or when the job
clearly fits another route below; say which engine and why in one line before building.

For Remotion framework questions (APIs, render options, audio, captions, upgrades), load the
`remotion-best-practices` skill rather than guessing.

## Remotion (default)

Use for: Shorts built from captured UI or recorded screen takes, loop reels, release promos, logo-led brand
films, UI showcases, narrated guides built from captures.
- Why: frame-exact timing from code, beat grids as numbers, deterministic renders, real UI captured as
  layers, variants as compositions, Studio preview for review.
- Templates and kits in this skill are Remotion. Copy them into the project; never import across projects.
- A motion-graphics reference means a fully animated Remotion build, not a screen recording with overlays
  (H10).

## HyperFrames (on request)

Load the `hyperframes` skill and follow its render contract.
- When: the user asks for HyperFrames, or the project already lives in it.
- Fits: HTML-first pieces where the page itself is the animation (title cards, kinetic type, overlays,
  short how-to clips built as one HTML document).
- The craft rules here still apply: `taste.md`, `motion.md`, the ledger. Only the engine changes.

## Screen recording plus an editor (on request)

- "I'll record the screen" still edits in Remotion: the takes are inputs (`kits/take.tsx`, the recorded-take
  path in `formats/shorts.md`). Cut in the user's own editor only when the user asks for it.
- When: the user records takes themselves (a live app, an agent session, a desktop tool), or the video is a
  long narrated walkthrough where real cursor timing matters more than layout control.
- Route, when they ask for their editor: record in the user's own setup, cut and place takes in their NLE. This skill gives pace, voice,
  copy and QA rules; it does not drive the recorder. An optional companion skill for recorded screencasts
  may exist in the user's setup (`screencast-recording`); use it if present.
- Never fake a recording with a mock UI, and never use recording where the reference is fully animated
  (H10).

## ui-camera-film (on request, or for a 3D UI showcase)

Load the `ui-camera-film` skill.
- When: a slow 3D camera film over a real web page or React component: tilted plane, shallow depth of field,
  parts building in zoomed shots, pointer and click waves inside the plane.
- It is Remotion underneath; this skill's showcase rules still bind (C3, M6, `motion.md` camera table).
- For a flat inspect overlay or a single tilted-plane shot inside a larger film, use this skill's own
  showcase template instead.

## video-shotcraft recipe cards (on request, by name)

Load the `video-shotcraft` skill.
- When: the user names a shotcraft card or its template, or wants a single cinematic move this skill's
  `cards/` does not cover (a 2.5D camera move over a real screenshot, a specific beat-synced cut).
- Licence: video-shotcraft is Apache-2.0. Cite its cards and rules by name ("shotcraft R1", "the whip-pan
  card"). Do not copy its code into this skill or a user's project as if it were ours; if code is reused,
  keep its licence notice and mark the files.
- Its default sound vocabulary (bright stock UI hits) conflicts with S2: keep its motion, use the sound
  rules here.

## Not engines

- Voice: ElevenLabs via `voice.md` (a paid call: yes first, H2).
- Music and sound: the user's own licensed files (B4, `sound.md`). Never generate a bed by default.
- Image or video generation: only when asked, and only with a yes (H2).

## Choosing quickly

| Ask | Engine |
|---|---|
| "make a Short / reel / promo / brand film" | Remotion |
| "film this page in 3D", "slow camera over the UI" | ui-camera-film |
| "use HyperFrames" or an existing HyperFrames project | HyperFrames |
| "I'll record it", agent session on camera | Remotion with the takes as `TakeShot` inputs; the user's editor only if asked |
| "do the <name> card from shotcraft" | video-shotcraft |
