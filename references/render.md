# Render: preview first, render only when asked

## Rules

- **Never render or export unless the user asked for it this turn** (H1). "Looks good" is not a render
  request. "Render it", "export", "make the mp4" is.
- **Preview first, always** (R1). The user reviews in Remotion Studio before any render.
- **Draft stills for your own checks are fine** (H1). A still is not a render of the video; use them freely
  for `qa.md`.
- **Frames the user names get rendered before you change them** (H8). "Remove 3150" means: still frame
  3150, name the shot it is in, then edit. Never edit from a guess of what is at a frame.
- **Re-renders keep the file name and overwrite** (H9). No `-v2`, no `-final`, no archive folder. Bump a
  version only when the user says the last file was published.
- **Trials go in a duplicate composition** (H6). See "Variants" below.
- **Three.js renders on the GPU** (H11). `remotion.config.ts` holds `Config.setChromiumOpenGlRenderer("angle")`,
  and render scripts pass `chromiumOptions: { gl: "angle" }`. Time 40 frames once: minutes per 40 frames means software.

## Preview handover

After every edit, hand over the Studio preview, not a file:

1. Make sure Studio is running (`npx remotion studio`, or the project's own script) and the composition
   loads without errors.
2. Tell the user, in two or three lines: the composition id, what changed, at which seconds (and frames),
   and anything you could not check (motion feel, sound).
3. Stop there. Do not offer a render in the same message; the user asks when they want one.

To let the user open it on a phone on the same Wi-Fi: start Studio with `--ipv4` and give them `http://<computer's address>:<port>/<Id>`.
Anyone on that network can open it too. To check a served file, read the static path from the page (`/static-<hash>/`): a wrong
path returns a web page with status 200, not an error.

Wording to copy:

> Updated in Studio, composition `<Id>`: <change> at <0:12-0:15> (frames <720-900>). Not checked: <what>.

## Stills (for checks, any time)

```bash
# one frame, half size, for a quick look
npx remotion still <entry> <CompId> <scratch>/f0720.png --frame=720 --scale=0.5

# several frames in one call
npx remotion render <entry> <CompId> <scratch>/frames --frames=0,120,240 --image-format=png

# with the props a variant needs
npx remotion still <entry> <CompId> <scratch>/f0720.png --frame=720 --props='{"variant":"b"}'
```

`<entry>` is the project's entry file (often `src/index.ts`); omit it if the project config sets it.
Write stills to a scratch folder, never into `out/` or `public/`. Contact sheets and zoom crops: `qa.md`.

## Video render (only when asked)

```bash
# 1080p composition at its own size
npx remotion render <entry> <CompId> out/<name>.mp4 --codec=h264 --crf=18 --color-space=bt709

# 4K from a 1080p composition: scale the output, not the layout
npx remotion render <entry> <CompId> out/<name>.mp4 --codec=h264 --crf=18 --color-space=bt709 --scale=2
```

- Compositions are authored at 1080 wide (1920x1080 or 1080x1920); export 4K with `--scale=2`. Captures and
  rasters must already be 2x or better or `--scale=2` only enlarges blur (shotcraft Q2).
- `<name>` comes from the brand file's output names, else the composition id. Same name every time (H9).
- Without `--color-space=bt709` our files came out with no colour tag (`ffprobe` says `unknown`), so each player guesses.
- After the render, check the file itself, not the preview: duration, frame count, size and audio stream with `ffprobe`; a sheet
  of frames from the file, first and last included; `blackdetect` and `freezedetect`; its sound lined up against the mix;
  and, with a voice, Whisper on its sound. Say where the file is. Then stop.
- A smaller copy to send: encode it in two passes from the full file at `limit in bits / seconds`, less the audio and a
  tenth for safety, and copy the audio stream as it is.
- Never delete or move older renders the user did not ask about.

## Variants as duplicate compositions

The approved cut stays pixel-identical while you try something (H6).

1. Add a prop (or a React context) that switches the trial on, default off:
   ```tsx
   type Props = { variant?: 'main' | 'b' };
   export const Film: React.FC<Props> = ({ variant = 'main' }) => { /* ... */ };
   ```
   Read it deep in the tree through a context if many shots need it; never fork whole files.
2. Register a second composition with the same component and length, different id and props:
   ```tsx
   <Composition id="Film" component={Film} defaultProps={{ variant: 'main' }} {...shared} />
   <Composition id="Film-B" component={Film} defaultProps={{ variant: 'b' }} {...shared} />
   ```
3. Prove the main one did not move: still a few frames of `Film` before and after the change and compare
   bytes (`qa.md`, "Render a frame twice"). Any difference means the trial leaked; fix before handover.
4. Hand over both ids in Studio. When the user picks one, fold it into `Film` and remove the switch.
5. Exception: "fix all" or "remove X" edits go straight into the main composition.
