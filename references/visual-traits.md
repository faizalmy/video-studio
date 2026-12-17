# Visual traits: ways to show a thing

Read when planning shots for an explainer, a product film or anything in 3D, after the script and before the storyboard.
It answers "how could this line look?". Pace and structure live in `formats/`, one maker's whole language in `styles/`.

Studied 16-17 Dec 2026: 16 videos by 12 makers, picked by eye for looking good, not at random. Times were read off frame
sheets, so they are good to about 0.1 s. Eleven traits were then built once in three.js, in one silent 30 s test film about
a camera lens ("built" below). The user approved the six move cards on 17 Dec 2026. The rest is **seen, not built**: expect the first try to be wrong (X7). No trait here has
been in a published video yet.

## The one finding that held almost everywhere

Good-looking videos do not look alike. Share of the picture in strong colour: 2% (Apple, Mac mini) to 93% (Kurzgesagt).
Bright share: 9% to 86%. What nearly all share is that **each keeps one colour logic for the whole video**, and you can say it
in a sentence (judged by eye; a showreel of many jobs and a partly filmed documentary do not count). Write that sentence before the first shot:

| Colour logic | Seen at | Fits |
|---|---|---|
| Colour only on the subject, the world is pale and plain | neo, Apple Mac mini, Yesway, Jared Owen (one flat teal) | one object, calm proof, real products |
| One background colour per place, so colour says where you are | Kurzgesagt (gym cyan, inside the body indigo), Zack D. Films (blue outside, pink inside the head) | stories that jump between outside and inside |
| Two tones and hard light shapes, nothing else | azma | metaphors, brand films |
| Dark room, colour only where light falls | Branch Education | machines, very small things |
| Grey crowd, colour on the one we talk about | Branch Education, our own field shots | shares, "one of many" |

Two of these may follow each other in one film when the change means something (outside, then inside). Do not mix them in a shot.

## Pick by what the line says

| The line says | Show it as | Seen at (makers) | State |
|---|---|---|---|
| "this thing" | colour only on it, the rest in one pale clay, daylight with a shadow pattern moving slowly | 4 | built |
| "inside it" | X-ray: the outside turns to light edges, the inside stays solid | Kurzgesagt, 0.33 s cross-fade (1) | built as a scan line, card `xray-scan` |
| "how it is built" | cut open, the cut surface in one loud colour | Jared Owen, Zack, Yesway's corner rooms (3) | built, card `cut-open` |
| "it has N parts" | pulled apart along one axis, then the parts named one by one | Jared Owen, about 1.4 s apart, then a slow half turn; Branch tints one layer at a time (2) | built, card `pull-apart` |
| "light, heat, signal goes through" | the beam itself, made of strands, narrowing to a point | Branch (1) | built, `Beam` in the kit |
| "change this and that follows" | keep everything still, move one part, let the effect answer in the same frames | Jared Owen (1) | built (the iris closes, the beam thins). Only worked once the camera rose to 20 degrees and the iris was lit and named |
| "far smaller than you think" | dive: the frame fills with one colour, the next scale is inside it | Branch in two videos, Kurzgesagt with cuts (2) | built, card `scale-dive` |
| "only these matter" | the crowd drains to grey and sinks around them | Branch, 1.6 s (1) | built, card `clear-the-crowd` |
| "look at one closely" | an enlarged copy rises, tied to the original by a cone of light | Branch, 0.8 s (1); Kurzgesagt uses a framed circle, 0.5 s | built, card `lifted-copy` |
| "it is this big" | a measuring line on a real edge, the number counts as the line grows | Branch, in two videos (1) | built, `MeasureLine` in the kit, with a fixed number |
| "this area" | tint that area on the surface, keep it on while the next one lights | Zack in two videos, Branch (2) | built as part of naming |
| "it pushes, pulls, turns" | arrows that bend round the shape, growing from their tail | Jared Owen, Zack (2) | seen |
| "from big to small" | travel sideways past objects, the last one still in frame, a coin or a person for scale | Branch (1) | seen |
| "it gets old, it breaks, it heals" | the material changes in place (rust creeps over a boiler, about 2.7 s), camera still | Yesway (1) | seen |
| "it can be anything" | the hero stays in the centre, the world round it is rebuilt again and again | Apple Mac mini (1) | seen |
| "more and more rooms, markets, features" | the small model shrinks to one side and the next one lands beside it on the same floor | Yesway (1) | seen |
| "it hurts, it fails" | one red light on the thing, not a red frame | Zack (1) | seen |

## Change of scene without a cut

| Device | What happens | State |
|---|---|---|
| Fill with one colour | the air closes in, the scene swaps inside it, the air opens | built |
| Glass to glass | into the tiny lens, out of the big one. Any two things of the same kind and shape work | built |
| Soft stuff fills the frame | smoke balls cover everything for about 1 s, then fly off the next subject (Apple Mac mini) | seen |
| Door of light | a thin slit of light holds for about 1.5 s, opens in 0.45 s, and the new world is behind it (azma) | seen |
| Layers fly off | the top layers leave one after another, from the far side to the near side, and uncover the next thing (Branch, about 3 s) | seen |

Use one of them as the film's signature (M7), not one of each.

## Light and material

- **Daylight with a pattern** on a pale room: cheap, and it makes plain shapes readable. Turn it slowly and the shadows crawl
  over the subject. Window light on a floor was seen in one video; the slats are ours. Kit: `WindowLight`.
- **Coated glass**: clear when you face it, coloured at the edge, the colour slides as it turns. Kit: `coated`.
- **Metal needs something to reflect.** Three long softboxes in a dark room are enough. Kit: `Softboxes`.
- **Air**: far things take the colour of the stage. It gives depth for free and hides where the floor ends. Kit: `Look.air`.
- **Clay with finger marks, cut paper with real shadows** (Apple Mac mini, Martin Smatana): one handmade material for
  everything, moving in steps. Seen, not built.

## Seen, not taken over

| Trait | Where | Why not |
|---|---|---|
| Glowing neon numbers with a mirror floor | Branch | glow is only allowed on live things (L5) |
| Blue glass panels, rings of icons, light rays behind a logo | Zelios | the blue-purple look and halos in `taste.md`, and C4 |
| Every colour at full strength | Kurzgesagt | it works there because all of it is drawn that way. Next to real UI it fights the product |
| Captions and labels in dark rounded boxes | Branch, Kurzgesagt | `captions.md` and `taste.md` prefer bare type. Plain words on a thin line did the job |
| Real-looking people | Zack, fern | needs models we do not have, and real persons are off limits |

## Limits

- 12 makers is not a trend report. "Seen at 1" means one maker, not a rule.
- Views were not used to rank traits. They ran from 5,800 to 34.9 million and say more about the channel.
- fern is partly filmed and Bohdan Martovskyi's video is a showreel of many jobs: used for ideas, not for the numbers above.

## Sources

[Mac mini](https://www.youtube.com/watch?v=3WpzNmY35S4) and [MacBook Pro](https://www.youtube.com/watch?v=GriXfu4tL30) (Apple) ·
[Hollow mask](https://www.youtube.com/watch?v=MCgVP8OKo5c), [Piranhas](https://www.youtube.com/watch?v=8R5i8MVBIJE) (Zack D. Films) ·
[Zooming into a CPU](https://www.youtube.com/watch?v=Bez-2cvYja0), [GPUs printed with light](https://www.youtube.com/watch?v=_gbDFq5h9KI), [Size comparison](https://www.youtube.com/watch?v=gfOD-Qpl6eg) (Branch Education) ·
[Your skeleton is electric](https://www.youtube.com/watch?v=RQprZZJIb6Y) (Kurzgesagt) ·
[Combination lock](https://www.youtube.com/watch?v=sftkP4CjjZs) (Jared Owen) ·
[Pit stops](https://www.youtube.com/watch?v=vlUUrrwcUQw) (neo) ·
[iPhone battery](https://www.youtube.com/watch?v=grBaH7LMnEY) (fern) ·
[GATE](https://www.youtube.com/watch?v=0qdPcFDLwP0) (azma) ·
[NeuraFlow](https://www.youtube.com/watch?v=aSte18D2_YE) (Zelios) ·
[Showreel](https://www.youtube.com/watch?v=hszNZTElIzE) (Bohdan Martovskyi) ·
[Isometric video](https://www.youtube.com/watch?v=uPZ607w3B24) (Yesway) ·
[Usual Hero](https://www.youtube.com/watch?v=wVeZtnrmTiM) (Martin Smatana)
