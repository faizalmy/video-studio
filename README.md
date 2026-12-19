# video-studio

A Claude Code skill for short product videos in Remotion: Shorts, loop reels, release promos, logo-led brand
films, UI showcase films and narrated guides. It holds recipe cards (one motion move each), copy-in code kits,
whole approved templates, and a ledger of craft rules learned from real review rounds.

Brand-neutral. Your brand (logo, palette, type, verbatim copy, music source) lives in your own profile outside
the skill, so the skill never invents it.

## Install

```bash
git clone https://github.com/faizalmy/video-studio.git ~/.claude/skills/video-studio
mkdir -p ~/.video-studio/brands
cp ~/.claude/skills/video-studio/profile/_template.md ~/.video-studio/profile.md
cp ~/.claude/skills/video-studio/brands/_template.md ~/.video-studio/brands/<your-brand>.md
```

Then ask Claude for "a 30 s release promo for <your-brand>" or "a Short showing <feature>".

## Layout

- `SKILL.md` the router Claude follows
- `references/` ledger, taste, motion, beat sync, sound, voice, captions, copy, render, QA, reference match, visual traits, formats, styles
- `cards/` motion moves; `cards/rejected/` moves that failed review
- `kits/`, `templates/` Remotion code to copy into a project
- `scripts/` beat grid, onset check, voice, Whisper check, stills, captions, study a video, trace a move and name its curve, reference match score
- `brands/`, `profile/` forms you fill in once

## Status

Status: 54 cards (38 approved or draft, 16 rejected), 21 kits, 8 templates, 12 scripts. Not yet validated by a full real-world rebuild.

MIT licensed.
