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

### 3D scenes (`@remotion/three`)

A floor, a field of marks or one tipped page needs no 3D library: `kits/object-handoff.tsx` projects the points itself
and draws them on a 2D canvas.

Use when the shot needs real depth, occlusion or a solved camera: stacked sheets, a slab, an object turning. For one
tilted page, CSS 3D (`kits/`, showcase template) is less work. What held up in a working build (Remotion 4.0.550):
- `<ThreeCanvas flat linear dpr={2}>` and `Config.setChromiumOpenGlRenderer("angle")`. With `flat linear` and a
  `NoColorSpace` texture, the colours a shader writes are the colours in the frame.
- Start from `kits/stage-3d.tsx`: camera, depth of field, glow on live things only, motion blur, grain, ripple ring.
  `Look` sets the world: pale or dark stage, how strong the caption strip and the dark corners are, and air.
- Ways to show an object (X-ray, cut, coated glass, light beam, window light, studio reflections, lifted copy, names on a
  line): `kits/stage-3d-looks.tsx`. Which one for which line: `visual-traits.md`.
- All motion from `useCurrentFrame()`; never a clock (R6). `useFrame(cb, 1)` is fine for drawing the lens passes, as long as
  it keeps nothing from the frame before. Hold the render for textures with
  `delayRender` / `continueRender`, and `cancelRender` on a load error.
- Page textures: capture at 2x or more, mipmaps on, anisotropy 16, or a tilted page shimmers.
- Many see-through layers: `depthTest` off and an explicit `renderOrder`, back to front.
- Glow over a transparent canvas: add to colour but keep alpha unchanged, or it covers what is behind the canvas.
- Text, lines and labels go in an SVG above the canvas, placed by the same projection function as the camera.
- Thousands of small parts: one `InstancedMesh` with a colour and a glow value per part, filled from the frame number.

Traps, all met in one 45 s film (17 Dec 2026):
- **A material made opaque stays opaque.** Set `transparent: true` from the start if it will ever fade, with a low
  `renderOrder`. Switched on later, the fade is ignored and the object pops.
- **Two flat sheets crossing** (a card through a table) swap in one frame. Slide one in from the side, or dissolve it.
- **A piece cut away in the shader still throws the whole object's shadow.** Turn `castShadow` off on that copy.
- **Glossy glass plus bloom gives a white flare** where it faces the key light. Raise roughness to about 0.4.
- **The stock bloom tests brightness**, so red and blue never glow. Test the strongest channel instead (the kit does).
- **A label lying on a block** must sit on the block's real top, about 0.02 above it. At a low camera even 0.15 reads as
  off centre.
- **Stains, ink and shadows drawn as a see-through brown** look like pale glass over dark parts. Multiply them
  (`MultiplyBlending`, `premultipliedAlpha`, white where there is nothing), so they can only darken.
- **An object "hidden" far below the floor** shows through the gaps. Scale it to 0.
- **Waves that run through parts** must not lift them through something lying on top: clamp them there.
- **A pale stage** washes out with dark-stage lights. Keep the clay at about 75% grey-white and the lights at half, and
  switch the caption strip off there. Set the darkest colour from the stage only when the stage is dark.
- **Round shapes from an outline** get soapy shading when corners share a normal. Give every corner twice (`turned`).
- **Two surfaces at the same height** tear into stripes, worst when cut open. Leave 0.1.
- **A clipping plane parked at the top of an object** cuts off whatever rises later. Park it far away.
- **Colour of air or stage switched on one frame** is a jump you can measure. Blend it before the scene changes.
- **Fading by dots (`alphaHash`)** looks like blowing sand in a still. Cut with a moving plane instead.
- The Mac may sleep in a long run and the renderer then times out with no pictures. Start it with `caffeinate -i`.
- Each run of the renderer leaves about 50 MB in the temp folder. Delete your own bundles, or a day of stills fills the disk.
- **Thousands of round parts**: sort them by distance, give only the near 10% the round shape and the shadow, the rest plain
  boxes. No seam was visible in stills. How much speed it gains was not measured on its own.
- A hidden browser pane makes playback look far slower than it is. Judge speed only while the preview is on screen. With low
  power mode on, playback sat near 30 here (seen once): check `pmset -g | grep lowpower` before blaming the film.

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
| "rebuild this shot", "match this reel" | Remotion, plus `reference-match.md`; `@remotion/three` if it is 3D |
| "use HyperFrames" or an existing HyperFrames project | HyperFrames |
| "I'll record it", agent session on camera | Remotion with the takes as `TakeShot` inputs; the user's editor only if asked |
| "do the <name> card from shotcraft" | video-shotcraft |
