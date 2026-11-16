# Kit attribution

Kits are MIT (see `LICENSE` at the repo root) except the files listed here.

## Derived from video-shotcraft (Apache-2.0)

Upstream: video-shotcraft, https://github.com/Vincentwei1021/video-shotcraft, Copyright 2026 Wei Yihao,
licensed under the Apache License 2.0 (full text in `kits/LICENSE-Apache-2.0.txt`).

| File | Upstream path | Changes |
|---|---|---|
| `kits/polish.tsx` | `demos/_fixtures/Polish.tsx` | comments translated to English; `FONT`, `tracking`, `softShadow`, `hairline`, `innerHighlight`, `surface` and `Backdrop` removed; `clamp01` exported; default vignette colour changed |

The file keeps the Apache-2.0 licence and carries a "Derived from video-shotcraft (Apache-2.0), modified" header.

## Original to this repo

Every other file in `kits/` is original work under MIT. `take.tsx` and `fx.tsx` import easing from `polish.tsx` but
copy no upstream code; their deterministic `hash` (sin times 43758.5453) is a common public-domain shader idiom.
Cards cite video-shotcraft moves by name only (`shotcraft:<card>`), with no code copied.
