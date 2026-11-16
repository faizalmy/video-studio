---
name: chat-composer-send
one-liner: a prompt types into a neutral chat composer, the send button dips, the prompt lands as a bubble and response rows rise in
use-when: showing an agent or chat step as a real interaction without a vendor's app on screen
formats: [promo, reel, short]
engine: remotion
beat-synced: optional
duration: typing span you choose (about two beats), press 9 frames, each row rises in 8 frames
energy: medium
verdict: approved
verdict-note: a generic composer shows the action without borrowing any app's look
learned: 2026-11
code: kits/chat-composer.tsx
rules: [M1, M9, H3, H5, S1]
related: [typed-span, pointer-press, send-wash, dot-cursor]
---
## Intent
The ask is the story beat: someone types a request, sends it, and work comes back. The composer is deliberately
plain (white panel, grey hairlines, one dark send button) so the viewer reads the action, not a product. Every part
is frame-driven: the prompt types across a window you set, the send presses on its frame, and response rows (tool
steps that tick done, a status, a reply) rise into place when their frame comes.

## Core motion
- Typing: characters = interpolate(frame, `typeAt`, [0, length]); the full prompt is laid out from the start with the
  untyped part hidden, so words never hop lines. Caret blinks every 15 frames once typing is done.
- Send button: 35% opacity until there is text; **lifeline**: `sendAt`, the press. It dips to scale 0.88 over
  `sendAt - 3` to `sendAt + 6`, then drops back to 35%.
- The prompt moves into a right-aligned user bubble at `sendAt` (80% max width), rising 12 px over 8 frames.
- Rows appear at their `at` and rise 12 px over 8 frames (cubic out); they are fully opaque from their first frame.
- Tool rows show a check mark at 25% until `doneAt` (default `at + 8`), then solid.

## Parameters
| param | value | feel when you change it |
|---|---|---|
| `typeAt` | [start, start + two beats] | shorter than the prompt can be read reads fake |
| `sendAt` | a beat, a few frames after typing ends | too soon after typing looks like a skipped step |
| press | scale 1 to 0.88 and back, -3..+6 f | a deeper dip reads as a toy button |
| row rise | 12 px over 8 f, cubic out | larger lifts look like cards flying in |
| `doneAt` | `at + 8` | longer gaps between rows feel like loading |
| `size` | 30 px body; padding 1.6 x size | scale the whole panel with `size`, not CSS zoom |
| `palette` | white, ink #151515, dim #6e6e6e, line #e2e2e2 | pass the brand's neutrals; no gradient fills |

## Sound
One click on the send press, pinned by its peak (S5). Optionally a quiet keyboard tick bed trimmed to the typing in
promos (S2). Nothing per row.

## Traps
- Prompts longer than two lines at size 30 overflow the composer's minimum height: shorten the prompt.
- Row frames must increase; overlapping rows stack but the rise looks like a jump.

## Never
- Put a vendor's logo or avatar in the composer unless the brand file allows it; pass your own `avatar` node.
- Narrate or caption the response rows' text when it is demo output (H5).
