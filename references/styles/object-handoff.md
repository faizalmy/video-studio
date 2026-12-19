# Style: object hand-off (one stage, things turn into things)

Motion only, as in `kinetic-explainer.md`: words, palette, pages and logos come from the user's brief, never from the
reference. Structure and script are in `references/formats/object-explainer.md`. Measured 16 Dec 2026 on five Shorts
from [youtube.com/@jesserurka](https://www.youtube.com/@jesserurka/shorts) at 60 fps, 1080 x 1920: captions and layout
on all five, shot motion mostly on
[one of them](https://www.youtube.com/shorts/BldKUI-ptL0). Its first 8.2 s were then rebuilt and compared frame by
frame (`reference-match.md`), which corrected four values here. Its first shot has its own file, `page-stack-fan.md`.
Frames below are at 60 fps. Halve them for 30. Code to copy: `kits/object-handoff.tsx` (curves, captions, field) and
`kits/stage-3d.tsx` (the lit 3D stage and its lens).

## Three speed curves

Every button, count and camera move measured after the opening shot fits one of three. The tip-over is the exception:
`1 - (1 - x)^4`. `x` runs 0 to 1 over the move.

| Curve | Shape | Formula | Used for |
|---|---|---|---|
| Arrive | fast, long settle | `1 - 2^(-10x)`, 33 frames, 50 for a count | anything landing: buttons, cards, numbers |
| Travel | slow, fast, slow | in-out cubic, 26 to 58 frames | the camera, an object crossing the screen |
| Leave | slow, then gone | `x^3`, 10 to 13 frames | anything going back or away |

In and out are never mirrored: things take about three times longer to arrive than to leave.

## The idea

There is one dark stage and the camera never leaves it. The next subject grows out of the one on screen: a chip on
a page lifts off and becomes the subject, a line on a page becomes a chain, the chain shrinks to one mark among
thousands. Only two true cuts were confirmed in about 300 s of video, both in one of the footage videos. Every other
jump that looked like a cut was a very fast move or a blur swap.

## Fixed layout

| Rows (of 1920) | What |
|---|---|
| 328 to 483 | Caption, one or two lines, same place in all five videos |
| about 500 to 1500 | The object. Footage fades to the stage colour at both edges, never a hard line |
| 1440 to 1640 | The picture fades to the stage colour, so nothing is cut by the app's own buttons and text below |

## Captions

- Groups of about 4 words (median 4, 4, 4, 4 and 5), on screen about 1 s (median 0.95 to 1.22 s), then a 4-frame gap.
- A word mounts on its spoken frame and settles over 4 frames: 9 px of rise and 9 px of blur to none.
- The word being said is bold and white. Words already said drop to regular weight and grey, so the eye is always on
  one word. A word is not there until it is said, and the line jumps to stay centred each time one joins.
- One key word per group, in 80 to 91% of groups. About 5 frames after it lands it takes the accent colour over 8
  frames while an underline sweeps in from the left. It keeps the accent until the group leaves.
- The whole group goes at once, over about 2 frames, never word by word.

## Hand-offs

| Move | What happens | Frames |
|---|---|---|
| Lift-off | Part of the current object (a button, a chip) grows 2.6 to 3.1 times toward the viewer, position and size on one Arrive curve. An empty slot stays where it was, the rest goes under a 38% black cover (its text measured 56% as bright) | 33 in, 10 to 13 back |
| Tip-over | A page lies down to make room: its top edge never moves, the bottom edge swings toward the viewer to about 65 degrees, and it becomes the far wall of the next shot | 22 |
| Growth | The object becomes the next one by getting longer, taller or more, with a live count beside it | 60 to 90 |
| Pull-back | The camera retreats until the subject is one mark in a field of them (below) | 58 |
| Dive | The camera rushes into one detail until it fills the frame, and that is the next shot | 6 to 12 |
| Blur swap | One flat card replaces another in place: a one-frame overlap, then blur to sharp | 4 to 5 |
| Light wipe | A bright band crosses the object, and it is the new state when the band has passed | 12 to 16 |
| Whip | The camera snaps to another place on the same stage. Slow, about 6 very fast frames, slow | 12 to 20 |

Holds are never frozen: a flat page grows about 1% in 100 frames, a tipped one sways 1.5 degrees, the camera over a
field keeps turning 0.05 degrees a frame. While an object waits, a light can run along it, about 3 frames per joint.

## The pull-back, in numbers

The strongest move in the style: from one mark to thousands in under a second, without a cut.

- **Distance moves by ratio, not by amount**: `near * (far / near) ^ travel`. Measured against the reference this fits
  within 0.03% over the whole move. A plain in-out on the distance itself looks like a jump, then a crawl.
- The reference went 157 times further away while the camera only tipped from 13 to 21 degrees.
- The point looked at moves on the same curve, starting about 10 frames later. The subject leads, the frame follows.
- One lens for everything (1700 px for a 1920 px tall frame). Nothing in the shot is a zoom.
- **Order in the field**: straight lanes, rows at one spacing, only the far ends ragged (lengths 13 to 37 in a row
  spacing of 44). Random on both sides reads as noise. A few percent in a dead colour make it believable.
- **Less detail as it shrinks**: the nearest neighbours are drawn like the subject for 2 frames, then everything is a
  plain line, 3.3 px wide near and 1.5 px far.
- A dark soft pool sits behind the number and its labels, or the field eats them.

## Depth and attention

- **Dim, do not delete.** A finished object gets smaller, drops to about half of its brightness and stays as
  context. Then the next one is read against it.
- One accent colour with one meaning: the live thing (the current step, the one in the crowd, the checked line).
- Things sit on a plane that leans away, so order reads as distance: newest near and large, oldest far and small.
- Type attached to an object scales with it. Only the caption and the big count stay flat to the screen.
- Cards and tags arrive with a small swing or a blur, never a bounce past their size.

## Colour

The first full film made from this file had the right pace and still looked poor next to the reference: two colours, flat
drawing. This section and the two after it are what fixed it. (One build, 17 Dec 2026.)

- **The reference is mostly dark.** 84% of its picture is near black and only 1.1% has strong colour, lime on 66% of that.
  It looks rich because the colour sits on the thing that matters, glows, and changes with the story. Adding more
  colour is not the fix by itself.
- **Stage**: near black with a slight cool or warm lean (`#09090d` there), never pure black. A floor grid at about 3%, so
  depth reads. Pick another hue for another brand.
- **One accent, far from everything else in hue**, at full strength: key word, underline, and every live line, node and edge.
- **Each further colour has one meaning, written in the plan**: red = lost or failed, blue = in reserve, the brand's hue
  = the brand's own object. In our film the key word also takes the colour of what it names (the reference keeps its
  accent even on "dies"). Lime for the link
  and also for "ruined" is where a blind reviewer marked us below the reference.
- **Failure takes the light away**: the accent goes out, red takes its place on the object, the floor and the edge, and it
  stays for a beat.
- **Real things bring the rest**: warm wood against a cold screen, full-colour pictures inside a grey window, a cup. At
  least one warm, real object in a dark technical film.

## Light

- Only live things give off light, and it is short: in the reference it is gone about 16 px from a line. Paper, cards
  and white text give off none. If white glows, the frame burns out and the colours go.
- **The light lands on something.** A lit piece tints its neighbours and the floor under it. That, more than the halo,
  makes it look shot and not drawn.
- Flares on a hit last 8 to 14 frames and fall back to a lower steady level. With 70 pieces flaring one after another, a
  third of the flare that looks right on one piece is enough.
- A colour pushed too far turns white. Keep its hue and let only the few hottest frames go white.

## Layers: what else is alive

The reference has three to five things moving at once almost all the time. Before building a shot, write one line for each:

| Layer | Examples |
|---|---|
| Main move | the part lifting off, the count, the fall |
| Camera | always drifting; its next slow drift lasts until the next move starts, so nothing parks |
| Follow-through | a label on a pole lags and swings, a sticker rocks as it lands, neighbours jump in a ring around the hit |
| Light | a pulse along a line every 46 frames, a ring running out from a landing, a scan line that lifts what it passes |
| Small life | steam, a blinking cursor, a wobble in a held phone, digits that blur while they spin |

Moves seen in the reference that this file had missed: a tag dropped on a string; particles poured from one object into
another; typing with a cursor, then a pointer click; an outline drawn round the line being talked about; the window
behind dims when one lands in front; the whole scene going out of focus and back as a scene change; strong motion blur on
every whip; a 3D object that falls, hits and cracks; the same object still there, smaller, two scenes later.

**Cause before effect.** A thing that breaks needs a visible hit (ring, jolt, splinters), and the broken part stays on the
table. Two of our worst faults were a corner that vanished and a tray that stood empty for half a second.

## Numbers

- A big number counts up to its value and holds. The share in the reference ran 12.51, 60.03, 80.71, 89.71, 93.63,
  95.34, 96.08, 96.40, 96.54, 96.65%, read every 6 frames: each step closes about half of what is left. So:
  `shown = end - (end - start) * 0.5 ^ (frames / 5)` for 50 frames (the Arrive curve), then the exact value.
- Digits have equal widths, so the number does not shake. Its label and source appear about 20 frames later, smaller.
- A button whose number gets longer stays centred and widens both ways. Letting it grow to one side looks like a slip.
- Use it when the count is the point. A number said in passing goes in the caption.

## Pace

| Measured on the five | Range |
|---|---|
| Big changes per 10 s | 5.8 to 10.9 |
| Share of frames with visible motion | 67 to 81% |
| Longest fully still stretch | 0.45 to 0.98 s |

These come with 208 to 228 words a minute: about one big change every 3 to 7 words. At our slower voice (V7) the same
plan gives fewer per 10 s. Count words per change, not seconds.

Sound: taken apart for one of the five only (17 Dec 2026), with the voice removed and in full stereo.
- **No sound effects were found**, only a voice and one music track. In the ten pauses looked at closely every sharp sound was
  a spoken consonant, and no band of sound met picture changes clearly more often than chance. A quiet effect mixed to the
  centre under a word cannot be ruled out.
- **The music is a chord pattern, not a tune**: B minor or D major, 120 BPM, soft short notes on every sixteenth, almost all between
  250 and 1,200 Hz, about 16 dB under the voice (5 dB once the kick is in). Nothing in the bass and nothing bright, so the voice has the room.
- **It tells the story by adding and taking away one layer at a time**: pattern alone for 15 s, a bare kick on every beat for
  16 s (no snare, no hats), kick out and the pattern melts into a held chord, a low note joins for 7 s, the sound opens up for
  2 s, then the music is gone and the closing call to action is voice alone.
- It changes on its own 8-bar grid, not on cuts (22 picture changes: no better than chance).
- Loudness -14.1 LUFS, peak -0.9 dBFS. An earlier version of this page said -17 for all five: that came from a mono copy, which
  reads 3 dB too low. The other four have not been measured again.

## Our rules still win

Same list as the format file. Glow is allowed in this style, only as described under Light (exception in L5). Words
start at about 35% ink and not 0 (H3), small labels are texture only (L4), no overshoot (M6).

## Tried on another topic

A 7.6 s silent test on an unrelated subject, with its own palette and typeface, was built from this file, the format
file and the kit. Then a full 45 s film, "This QR code is damaged", silent, 12 shots in one three.js world. Measured with
`scripts/study_video.py`, the same way for all three:

| | Reference | First version, flat | Second version, 3D |
|---|---|---|---|
| Picture changing per 0.1 s | 11.6% | 4.4% | 19.9% |
| Fast motion, px per 0.1 s | 93 | 25 | 81 |
| Things moving at once | 12.8 | 17.2 | 13.8 |
| Strong colour, share of the picture | 1.1% | 1.1% | 7.7% |
| Hues at a time | 0.8 | 0.8 | 1.9 |

A reviewer who was not told which was which put the second version ahead of the reference in 9 of 12 areas, level on
captions and behind on colour discipline and variety of scenes. That is one reviewer, an AI model looking at stills, before
the ten faults it named were fixed (the table is from after).
The user approved the 3D version on 17 Dec 2026, after turning the flat one down for poorer colour and motion.
Still unproven: a real voice, a brand's own palette, and how viewers react.
More ways to show a thing, from other makers: `../visual-traits.md`.
