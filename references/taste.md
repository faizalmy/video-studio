# Taste: the design law, applied to frames

A video frame is a page that moves. Every slop tell from web design shows up in video too, usually louder,
because it repeats 30 or 60 times a second. Read this before the first frame and again before handover.

The user's words in chat win. The brand file wins over these defaults for palette, type and marks. Inside
the product's real UI, the UI is what it is: never restyle captured screens to pass this list (H7).

## The test

Pause on any frame and ask: could this frame belong to any other product's video? If yes, it is slop, even
when nothing on the list below is in it. Avoiding tells is the floor. A point of view is the job.

## Slop tells, as they appear in video

**Light and colour**
- **Glow and bloom.** A soft halo behind the logo, a blurred copy of a card's own shape behind it, a radial
  bloom in a corner of a dark frame, a glow clipped flat by the frame edge. Cut it. If an object needs light,
  give it one directional source with real falloff, or none. One style has a scoped exception: see L5.
- **Glints on everything.** A sheen sweep on every card as it lands. At most one light pass per shot, on the
  hero, clipped inside its own radius (shotcraft Q4).
- **Saturated accent.** One loud brand-bright swatch on the key word, the dot, the button and the underline.
  Make the accent tonal: a value step lighter or darker than its surroundings, desaturated.
- **Gradient type.** Words filled with a multi-hue gradient. Type is one solid colour.
- **Blue-purple.** Blue-to-purple washes, lilac accents, the indigo-slate "dark product" base. A dark film can
  be warm charcoal, green-black, true neutral, anything chosen.
- **Unchosen neutrals.** Cream or beige "editorial" backgrounds, UI-kit grey (around `#f3f4f6`) as the stage.
  Pick a surface that belongs to this brand, from the brand file.
- **Candy auroras.** Drifting blurred pastel blobs behind the subject. If the background needs life, author
  it: a lit surface, a texture, a field that reacts to the beat.
- **Colliding colour.** A chart hue or warning red promoted to brand colour (L1). Two saturated hues in one
  frame. A hard colour seam at a cut where one shot's tone should hand off to the next.

**Type and copy**
- **Default display fonts.** The free trending faces carrying the brand line (Inter, Space Grotesk, Sora,
  Syne, Archivo, Fraunces, Cormorant, the Didones, and the "safe designer" swaps). Use the brand's own face
  from the brand file. If there is none, ask; a neutral system sans for captions is fine.
- **Mono as costume.** Monospace on every label to look technical. Mono only for real data: code, a
  timestamp, a command.
- **One label treatment everywhere.** Tracked-out caps on the eyebrow, the button, the end card and the
  credit. Give different roles different treatments, or cut the labels.
- **Tall wrapped titles.** A title card that wraps to three or four lines with one coloured word stranded at
  the bottom. Hold display lines to one or two lines.
- **Cramped display type.** Big numbers and words with tracking pulled tight until glyphs touch. Big type
  needs air.
- **Em dashes.** None in on-screen text, captions or titles (W7). Use a hyphen, a colon, or two sentences.
- **Invented copy.** Taglines and headlines are copied from the brand file, never written (H4).

**Geometry and craft**
- **Centring misses.** A number high in its circle, a label off-axis in its pill, a logo a few pixels left of
  frame centre. Verify with a zoom crop (see `qa.md`), never by eye at thumbnail size. In SVG text set
  `text-anchor: middle` and `dominant-baseline: central`, then check optically.
- **Clipped content.** A camera push that slices a heading's caps at the frame edge, a tooltip cut by the
  capture box, a calendar's last row cut by a mask, a clip-path notch that shaves a label. Clear the cut:
  pad content past any crop, mask or frame edge by more than the cut removes, at every frame of the move,
  not only the rest frame. Vertical video: keep content inside the platform safe zone.
- **Hard panel edges.** The edge of a page or plane visible during a zoom-out, a capture ending in a flat
  slab. Ease the camera so the edge never enters, or let the page dissolve into the stage.
- **Botched shadows.** A wide soft cloud under every card, a hard-edged box behind a panel, a shadow that is
  the element's own shape blurred. One tight, low-offset shadow tinted to the surface, or none.
- **Grain over text.** Grain, noise and vignette sit on the stage, under the UI (L3). Never over words.
- **Icon in a tile, logo on a chip.** Bare marks only. No coloured squircle behind an icon or a logo.
- **Fake window chrome.** Traffic-light dots and a generic dark panel to say "software". Show the real UI
  (H7). If the product is a file, show the file.
- **Crude illustration.** Bars drawn from divs, floating spheres, dashed orbits, placeholder stat cards.
  Either a crafted, detailed object or real footage.
- **Logo over product UI.** Keep marks and UI in separate shots (C4).

**Motion**
- **Hover-lift bounces.** Buttons and cards that hop up or scale-bounce when "pressed". A press is a small
  dip or a state change, no overshoot on product UI (M6).
- **Content hidden behind an entrance.** Text starting at opacity 0 and fading in, a section that only
  exists once a timeline fires. A still at any frame must show the content (H3). Move things that are
  already there: position, scale, blur, a mask that wipes over visible content.
- **Decorative bobbing.** Cards floating up and down on a loop with no reason. Motion must say something.
- **Underline wipes and growing rules.** The reflex "emphasis" move. Use a weight or tonal shift.
- **Botched fills.** A bar whose rounded caps go flat mid-animation (scaleY on a rounded shape), or a fill
  that stops short of its track. Animate width or a clip with stable caps, to the full length.
- **One transition repeated.** The same wipe at every cut (M7).
- **Camera shake.** No handheld noise on bright product films (shotcraft Q3).

## Premium moves (pick the few that fit)

Use none of these by reflex. Pick what this brand and this format need, and make them one system.

- **One signature artifact.** Decide first: the one object only this film has (the product's real UI in a
  crafted camera move, a mark that travels the whole film, a bespoke rendered object). Every shot serves it.
- **Atmosphere, not a flat fill.** The stage is an environment: a lit surface, a fine texture, a tone that
  shifts with the story. Not one flat colour behind boxes.
- **One colour logic.** One sentence that says what colour means in this film ("only the product has colour", "blue is
  outside, pink is inside"). Good-looking videos differ in everything else (`visual-traits.md`, judged by eye).
- **Layered depth.** Foreground type or pointer, midground subject, background stage. Let one element cross
  a layer (a panel bleeding off the bottom, a card passing in front of the camera). Shallow depth of field
  on a tilted plane is approved for showcases (C3).
- **Tonal accent.** Emphasis by value and weight, never by a poster-bright swatch.
- **Cohesion.** One palette held with discipline. One type voice: the brand face plus one quiet neutral at
  most. One corner radius, one arrow, one transition language. Mismatched good parts read as ugly.
- **Creative, not realistic.** When the brief says creative or bold, choose one authored medium and hold it
  (a print look, one illustration style, a single lit material). Stock realism reads as the opposite.
- **The real product, populated.** Real captured screens at real density beat any mock (H7, L2). Demo data in
  them stays background (H5). With no capture yet, drawn placeholder UI is allowed for a draft or when the user
  asks: clearly plain, and replaced by the real capture before publishing (H7).
- **Specifics.** Real marks, real UI, real words from the brand file. Never a fake logo or customer.
- **A heartbeat.** Dead-looking is a fail on its own (M11). Every phrase gets a visible action; holds still
  carry life (a slow drift, a kick bump where allowed, B5). Calm is a style; empty is a miss.

## Video-only rules

- One move per fragment, and one strong hit per big move (M1, S1).
- Text people must read is big enough on a phone: check a still scaled to 360 px wide (shotcraft Q11 sets a
  floor of about 5% of frame height for captions; Shorts captions are larger, K1). Text that is only
  texture is visibly softened; there is no "meant to be read but too small".
- Marks stay flat: no extruded spin, no wireframe logo (C4).
- Frame 0 is a composed frame, not a fade from black or an empty stage (P1, B3).
- The last frame is composed too: no frozen tail, no half-faded end card.

## Before handover

Walk this file against the contact sheet (`qa.md`). For each tell, name the frames you checked. Fix what
fails, then hand over.
