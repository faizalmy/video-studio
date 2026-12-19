---
name: video-studio
description: Make short product videos in Remotion with taste - Shorts, loop reels, release promos, logo-led brand films, UI showcase films and narrated guides - from recipe cards, copy-in code kits, validated templates and a ledger of craft rules learned from real reviews (pace, beat-synced cuts, captions, voice, sound, render discipline, independent review). Brand-neutral; each user keeps their own brand profile outside the skill. Use when asked to make, edit, retime, review or plan a product video, Short, reel, promo, brand or logo film, UI showcase or narrated guide, to sync cuts to music, to pick or build a single motion move, to write or check narration and captions, to review a cut for weak spots, to learn the format or style of someone's videos, or to rebuild or match a reference shot (including 3D and Three.js looks) and compare it with the original.
metadata:
  license: MIT
---

# video-studio

Craft for short product videos, built in Remotion. Everything here is brand-neutral: the user's brand
(logo, palette, type, verbatim copy, music source, allowed sounds) lives in their own brand profile, and
their personal working rules in their own profile. The skill never invents either.

## Step 1, always

1. Read the **Hard rules** at the top of `references/ledger.md`.
2. Load the user's files, first match wins, and say which you loaded:
   - profile: `$VIDEO_STUDIO_HOME/profile.md` (default `~/.video-studio/profile.md`)
   - brand: `brand.md` in the video project, else `$VIDEO_STUDIO_HOME/brands/<brand>.md`
   If the brand file is missing and the video shows a brand, stop and offer to fill `brands/_template.md`
   with the user. Never guess a logo, palette, tagline or font. If the user names the bundled example or asks
   for a demo, `brands/example.md` may be the brand file. A missing profile means this skill's defaults; say so.
3. The profile and brand win over this skill's defaults; the user's words in chat win over both.

## Step 2, pick the job

| Job | Read | Engine |
|---|---|---|
| Short (how-to, list, result-first) | `references/formats/shorts.md`, `captions.md`, `copy.md` | Remotion |
| Short in a named motion style ("like InsiderForce", kinetic explainer) | `references/styles/<style>.md`, then the Short row | Remotion |
| Object explainer ("like Jesse Rurka", 3D explainer, every line a thing on screen) | `references/formats/object-explainer.md`, then `references/styles/object-handoff.md`, `kits/object-handoff.tsx`, `kits/stage-3d.tsx`, `captions.md` | Remotion, `@remotion/three` for depth |
| "How could this line look?", more visual variety, show the inside, the parts, the size | `references/visual-traits.md`, then the card it names; `kits/stage-3d-looks.tsx` for 3D | Remotion, `@remotion/three` |
| Learn a format or style from someone's videos | `references/study-a-video.md` + `scripts/study_video.py`, `scripts/trace_move.py` | none, reading only |
| Rebuild or match a reference shot, "compare it with the original" | `references/reference-match.md` + `scripts/match_score.py`; measured looks in `references/styles/` | Remotion, `@remotion/three` for 3D |
| Loop reel, beat-cut reel | `references/formats/reels.md`, `beat-sync.md` | Remotion |
| Release promo | `references/formats/promos.md`, `beat-sync.md`, `sound.md` | Remotion |
| Logo-led brand film | `references/formats/brand-films.md`, `beat-sync.md` | Remotion |
| UI showcase (tilted plane, inspect overlay, 3D camera) | `references/formats/showcases.md` | Remotion |
| Narrated guide or long video | `references/formats/guides.md`, `voice.md`, `copy.md` | Remotion; screen takes if the user records |
| One move only ("make this swing") | `cards/INDEX.md`, then the card and its kit | Remotion |
| Voice-over; a voice for a film that is already animated | `references/voice.md` (section 8 for the second) + `scripts/voice.py` | ElevenLabs |
| Music and sound effects | `references/sound.md`, `beat-sync.md` | user's own files |
| Review a cut, "find weak spots" | `references/qa.md` | clean-context subagent |
| Render or export | `references/render.md` | only when asked this turn |

Other engines only when the user asks: HyperFrames (load the `hyperframes` skill), the user's own editor
for screen recordings (recorded takes still go into Remotion by default). `references/engines.md` says when each fits.

## Step 3, build

- Start from the closest `templates/<name>/` (copy it, never import it) or from `kits/` pieces.
- Taste: `references/taste.md` and `references/motion.md` apply to every frame.
- Determinism: no `Date.now()` or `Math.random()`; seeded noise only. A frame rendered twice is identical.

## Step 4, before handing over

1. Self-check with stills: `scripts/stills.py` (contact sheet + zoom crops), not a render.
2. For anything longer than 15 s, a clean-context subagent review per `references/qa.md`.
3. Hand over the Studio preview. Do not render unless the user asked for a render this turn.

## Files

| Path | What |
|---|---|
| `references/ledger.md` | every rule: ID, rule, scope, date learned, why, what it replaced |
| `references/` | taste, visual traits (ways to show a thing), motion, beat sync, sound, voice, captions, copy, render, QA, reference match, engines, formats, styles (measured motion languages of reference channels) |
| `cards/` | one motion move per card: intent, core motion, parameters, traps, kit path; `rejected/` holds moves that failed review |
| `kits/` | copy-in Remotion code: beat clock, easing, shots, transitions, captions |
| `templates/` | whole approved edits to copy, each with `TEMPLATE.md` |
| `scripts/` | beat grid, onset check, voice, Whisper check, stills, captions, sfx finalize and pin, study a video, trace a move and name its curve, reference match score, card lint |
| `brands/_template.md`, `profile/_template.md` | forms the user copies to `~/.video-studio/` |
