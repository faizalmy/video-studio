# Copy: narration, hooks and on-screen words

Every word a viewer hears or reads. Written before any paid voice call and before any caption is placed.

## Rules

**Brand text is copied, never written (H4).** Taglines, headlines and product names come word for word from the
sources listed in the brand file. Never invent one, shorten one or join two. If the brand file has no allowed
line for the slot, leave the slot empty and ask.

**Demo data is not content (H5).** Every name, number, row, label and page title inside a product's demo UI is a
placeholder. Never narrate it, caption it, highlight it, title a shot after it or name a scene after it. That
includes block or page names that describe the demo's business. Talk about:
- the UI: layout, controls, parts ("charts inside the grid", "a filter bar")
- the UX: what a viewer can do ("drag a booking to move it", "click a slice to drill in")
- the style: look, spacing, theme, light and dark

**Plain statements of fact (W1).** One fact per sentence. Cut:
- rhetorical triples ("the same project, the same tool, the same result")
- "exactly as it was" and other emphasis phrases
- opinion hooks ("for me, the part that saves the most time...")
- scare or consequence clauses, reassurance lines
- re-touring a feature an earlier beat already showed

When a plainness rule and a "sound more human" edit conflict, plainness wins.

**Each video stands alone (W2).** Never "this time", "last video", "in the next one", or an episode number.

**Round catalogue counts down (W3).** "More than 500", never "517": exact counts go stale. Verify the number at the
brand's own public source before writing it.

**Hooks state what the footage proves (W4).** Never open on a made-up claim about what products usually do. Never
reuse a hook formula across videos: a cost hook ("X takes weeks to build") became a cliche in two uses.

**On-screen titles name the UI type (W5):** "Dashboard", "Data grid", not the product's internal block name.

**Commands come from public docs (W6)** in every format that shows one; a guide also shows the doc page. Show an
install command only when the product has one.

**No em dashes (W7)** in on-screen text, captions or narration scripts. Use a colon, a full stop or a comma.

## Shorts strategy (P)

- **P1 Frame 0 is the result.** The product or the result fills the frame, with the hook words already readable at
  phone size. No brand intro longer than 2-3 s; the brand comes at the end.
- **P2 Never-seen frame plus a real problem.** Open on the strangest result frame, the one least like ordinary UI,
  AND tie it to a problem from the viewer's own world. The odd visual alone did not hold viewers.
- **P3 Pitch only what you can defend.** Before proposing a Short, answer:
  - Would a scroller stop on frame 0?
  - Would a non-expert know what they are looking at, and why it matters, within 2 s?
  - Does it repeat a topic, format or hook already posted on the channel? Check the channel first.
  If none of your ideas pass, say so instead of pitching filler.
- **P4 Script from real reference videos.** See below.
- **P5 Take the language, never the content.** Lift a reference's pacing, motion and energy; never its copy,
  palette, headline or product shot.

A how-to Short that only lists steps gives no reason to care. The shape that held: a hook from the footage, short
step lines (one per on-screen step), and a close that is the brand file's call to action. A context line comes
from a source the brand file lists (H4). Vary the wording of every line from Short to Short.

## Writing from reference videos (P4)

A script invented from nothing drifts into made-up structure and claims. Anchor it:

1. Find 2-3 recent top videos in the same niche and format. For Shorts, prefer ones well above their channel's
   median views, and only formats you can make (faceless if your channel is faceless).
2. Watch each one whole at 1 fps (`ffmpeg -vf fps=1,tile=...` contact sheets) and read the full transcript. The
   transcript alone misses how things are shown.
3. Map every line to its shot: what is on screen, for how long, the cut rate, where the hook lands, where the
   payoff lands.
4. Write your own line on each move, from your product's own facts. Never copy a sentence.
5. Match their length. List the references in the plan.

If web research is not available, say so and ask the user for 2-3 reference links; never skip this step.

## Sizing words to time

- Narration: about 155 words per minute (V7). `words = seconds * 155 / 60`.
- Every phrase gets a visible action (M11); one move per fragment, about 2 s (M1).
- More than ~1 s of action with nothing said: rewrite the line to describe the action as it happens (V8).
- A Short caption chunk: 1-4 words, prefer 2-4 (`captions.md`).
- An on-screen title: one or two lines, never a tall stack.

## Voice-only spellings

Some words must be spelled differently for the voice than on screen: the brand name as IPA, numbers as words,
words the voice mangles. Keep them in the script module's `TTS` list (from the brand file), never in the caption
text. If a word keeps breaking, use a plainer word the brand file allows instead.

## Checklist before any paid voice call (H2)

Run every line of the script through this. Fix, then ask for the yes.

- [ ] Every brand line is copied verbatim from a source listed in the brand file (H4).
- [ ] No name, number, label or page title from demo data anywhere (H5).
- [ ] Each sentence states one fact. No triples, emphasis phrases, opinion hooks, scare or reassurance lines (W1).
- [ ] No beat re-tours something an earlier beat showed (W1).
- [ ] No reference to other videos, episodes, "this time" or "next time" (W2).
- [ ] Counts are rounded down and checked at the public source today (W3).
- [ ] The hook states what the footage proves, and its formula is not one already used (W4).
- [ ] Titles name the UI type (W5); every command shown comes from public docs, an install command only if the
  product has one (W6).
- [ ] No em dashes (W7).
- [ ] Each beat's word count fits its length at ~155 wpm (V7), and no action runs over about 1 s unspoken (V8).
- [ ] Short: frame 0 shows the result with readable hook words (P1); the idea passes the three P3 questions.
- [ ] Voice-only spellings and pronunciations are in the `TTS` list, from the brand file (V4).
- [ ] Every number said matches what the film shows and the real thing behind it, and the sums a viewer can do work out.
  (A script named a number of spares, then had it all fail at about half of that. Both were true, but it never said that one
  repair uses two, so it looked wrong.)
- [ ] A reader with no context got the words alone and said back what it means, what "it" and "they" point to, and what
  does not add up.
- [ ] Voiced Short: no long run of short sentences (W8). Join pairs with and, so or but, still one fact and one picture per half.
- [ ] A film that is already animated: the script was tried on a copy of the project first (`voice.md`, section 8).
- [ ] The character count and credit cost are stated to the user.

## Traps

- Writing the line from what the demo shows instead of what the product does.
- A hook that sounds good but the footage does not prove.
- Editing the script after the voice exists: the words no longer match the take, and the fix is a full beat.
- Copying a reference's headline because it worked for them.
