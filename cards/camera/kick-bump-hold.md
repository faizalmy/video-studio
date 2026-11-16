---
name: kick-bump-hold
one-liner: the whole frame takes each kick as a small decaying scale pulse, and stays dead still inside the holds you mark
use-when: a music-led brand film whose holds should feel the beat without a visible move
formats: [brand-film]
engine: remotion
beat-synced: yes
duration: one music beat per pulse (31 film frames at 116 BPM, 60 fps)
energy: low
verdict: approved
verdict-note: held frames felt the music while a marked still stayed still
learned: 2026-11
code: [kits/kick-bump.tsx, templates/brand-film-dot-lead/src/Film.tsx]
rules: [B5, B1, B3, M2, M9]
related: [logo-dot-lead, rising-page-wipe, wander-drift, wordmark-on-beat, shotcraft:beat-cut-moves]
---
## Intent

In a logo-led film long holds are the point, but a frozen hold under a pumping bed feels detached from the music.
The kick bump lets the whole frame breathe on each kick, so a hold still sits on the beat. Holds that must be still
(a mark landing, a line to read) are listed and get no pulse.

## Core motion

- Phase inside the beat: `phase = ((f - offset) mod T) / T`, where `T` is one music beat in film frames.
- **lifeline**: `scale = 1 + amount * (1 - phase)^3` with `amount = 0.008`; the cubic decay puts all the energy on the
  kick and leaves the rest of the beat calm.
- Wraps the whole film (`AbsoluteFill`), not one layer.
- Off inside `still` ranges ([from, to] story beats) and after `until` (the beat where the track's kick stops).
- The brand-film template turns it on per scene (`kick: true`) and off for the looks and final scenes.

## Parameters

| Param | Value | Feel when you change it |
|---|---|---|
| `amount` | 0.008 (+0.8%) | 0.015 and up reads as a zoom on every kick; the cursor-led film template uses 0.003 for a gentler pulse |
| decay | `(1 - phase)^3` | linear decay keeps the frame moving all beat long |
| `still` | e.g. `[[3.5, 6]]` beats in the line scene, `[[2, 3], [5, 6], [8, 9], [11, 13]]` in product | missing ones put a pulse on a hold meant to read |
| `until` | the beat the kick stops | pulsing after the kick ends reads as a bug |

## Sound

None of its own; it rides the bed's kick. The bed plays from frame 0 (B3).

## Traps

- A pulse inside a hold marked STILL broke the hold (B5).
- Pulsing on a beat grid that is not the fitted one drifted off the kick within a minute; fit the grid first (B1).
- Treating it as a full-frame impact: it is not one of the 3 allowed impacts (B6), but bigger amounts turn it into one.

## Never

- Not outside brand films unless the format asks for it; promos and reels keep beat accents on elements.
- Never on a muted intro: the music and the pulse start at frame 0.
