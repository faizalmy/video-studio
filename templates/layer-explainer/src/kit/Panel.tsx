import React from "react";
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {PANEL_H, PANEL_PAD, PANEL_W, Rect, layer} from "./stage";
import {wander} from "./anim";

export type CameraKey = {
  at: number; // frame
  rect: Rect; // panel-node px to frame
  fill?: number; // share of the frame the rect fills, 0.86 by default
  tilt?: [number, number]; // rotateX, rotateY in degrees
};

const ease = Easing.bezier(0.45, 0, 0.2, 1);

// Camera over the panel: each key frames one rect; between keys the centre and the (log) scale glide.
const cameraAt = (keys: CameraKey[], frame: number, W: number, H: number) => {
  const pose = (k: CameraKey) => {
    const [x, y, w, h] = k.rect;
    const fill = k.fill ?? 0.86;
    const s = Math.min((W * fill) / w, (H * fill) / h);
    return {cx: x + w / 2, cy: y + h / 2, ls: Math.log(s), rx: k.tilt?.[0] ?? 0, ry: k.tilt?.[1] ?? 0};
  };
  const poses = keys.map(pose);
  const at = keys.map((k) => k.at);
  const pick = (f: (p: ReturnType<typeof pose>) => number) =>
    poses.length === 1
      ? f(poses[0])
      : interpolate(frame, at, poses.map(f), {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease});
  return {cx: pick((p) => p.cx), cy: pick((p) => p.cy), s: Math.exp(pick((p) => p.ls)), rx: pick((p) => p.rx), ry: pick((p) => p.ry)};
};

// The white app panel on the canvas, moved by the camera. Children are layers placed in panel-node px.
// focus: everything soft and dimmed except one rect (the part being talked about), blur in px of the panel; the
// soft part also goes a little darker and greyer as it blurs, so the sharp rect reads as lit.
// drift: the always-on wander (0 holds the camera dead still). below: drawn under the card (pieces that fly out
// from behind it).
export const Panel: React.FC<{
  camera: CameraKey[];
  height?: number;
  width?: number;
  focus?: {rect: Rect | Rect[]; blur: number} | null;
  above?: React.ReactNode; // drawn once over everything, never blurred (lifted pieces)
  below?: React.ReactNode; // drawn under the card
  drift?: number;
  children: React.ReactNode;
}> = ({camera, height = PANEL_H, width = PANEL_W, focus, above, below, drift = 1, children}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const c = cameraAt(camera, frame, W, H);
  const d = wander(frame, drift);
  const card: React.CSSProperties = {
    position: "absolute",
    width,
    height,
    borderRadius: 40,
    background: "#FFFFFF",
    // Self-coloured edge and one tight, low shadow from above; no bloom.
    boxShadow: "0 0 0 3px rgba(0,0,0,0.045), 0 10px 24px -12px rgba(0,0,0,0.18)",
  };
  const blurring = focus && focus.blur > 0.05;
  const sharp: Rect[] = !focus || focus.rect.length === 0 ? [] : Array.isArray(focus.rect[0]) ? (focus.rect as Rect[]) : [focus.rect as Rect];
  return (
    <AbsoluteFill style={{perspective: 6000}}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width,
          height,
          transformOrigin: "0 0",
          transform: `translate(${W / 2 + d.x}px, ${H / 2 + d.y}px) rotateX(${c.rx + d.rx}deg) rotateY(${c.ry + d.ry}deg) scale(${c.s * d.s}) translate(${-c.cx}px, ${-c.cy}px)`,
        }}
      >
        {below}
        <div style={card}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              filter: blurring ? `blur(${focus!.blur}px) saturate(${1 - 0.045 * focus!.blur})` : undefined,
            }}
          >
            {children}
          </div>
          {/* The dim: a grey veil over the soft card (white included), under the sharp rects. */}
          {blurring ? <div style={{position: "absolute", inset: 0, borderRadius: 40, background: `rgba(60,60,60,${0.009 * focus!.blur})`}} /> : null}
          {blurring
            ? sharp.map(([fx, fy, fw, fh], i) => (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "#FFFFFF",
                    clipPath: `inset(${fy}px ${width - fx - fw}px ${height - fy - fh}px ${fx}px round 18px)`,
                  }}
                >
                  {children}
                </div>
              ))
            : null}
          {above}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A layer's pixels at its own size: the captured image, or the drawn node (the stage registry's one seam).
export const LayerArt: React.FC<{name: string}> = ({name}) => {
  const l = layer(name);
  return l.file ? (
    <Img src={staticFile(`layers/${l.file}`)} style={{position: "absolute", inset: 0, width: "100%", height: "100%"}} />
  ) : (
    <div style={{position: "absolute", left: 0, top: 0, width: l.size[0], height: l.size[1]}}>{l.render?.()}</div>
  );
};

// One layer inside the panel (panels sit at the content origin; elements at their captured place).
export const PanelLayer: React.FC<{name: string; opacity?: number}> = ({name, opacity = 1}) => {
  const l = layer(name);
  const [x, y] = l.atInPanel ?? [0, 0];
  if (opacity <= 0) return null;
  return (
    <div style={{position: "absolute", left: x + PANEL_PAD, top: y + PANEL_PAD, width: l.size[0], height: l.size[1], opacity}}>
      <LayerArt name={name} />
    </div>
  );
};

// Fade between panel states over `dur` frames starting at `from`.
export const fadeIn = (frame: number, from: number, dur = 18) =>
  interpolate(frame, [from, from + dur], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease});

// Part of one layer, clipped to `rect` (panel-node px) and nudged by dx: used to slide a single column
// between two states while the rest of the table stays still.
export const ClipLayer: React.FC<{name: string; rect: Rect; dx?: number; opacity?: number; cover?: boolean}> = ({
  name,
  rect,
  dx = 0,
  opacity = 1,
  cover = false,
}) => {
  const [x, y, w, h] = rect;
  return (
    <>
      {cover ? <div style={{position: "absolute", left: x, top: y, width: w, height: h, background: "#FFFFFF"}} /> : null}
      {opacity > 0 ? (
        <div style={{position: "absolute", inset: 0, clipPath: `inset(${y}px calc(100% - ${x + w}px) calc(100% - ${y + h}px) ${x}px)`}}>
          <div style={{position: "absolute", inset: 0, translate: `${dx}px 0px`, opacity}}>
            <PanelLayer name={name} />
          </div>
        </div>
      ) : null}
    </>
  );
};

// Camera pose that shows the panel bleeding up from the bottom edge, tilted away, at 80% of the frame width: the
// section card's table. A scene opens on it under the card text and glides to its first shot, so the card's table
// and the shot's table are one object (no cut). `lift` raises it (share of frame height) while the title types.
export const bleed = (at: number, lift = 0, W = 3840, H = 2160): CameraKey => {
  const s = (0.8 * W) / PANEL_W;
  const top = H * (0.68 - lift);
  const cy = (H / 2 - top) / s;
  const w = W / s;
  const h = H / s;
  return {at, rect: [PANEL_W / 2 - w / 2, cy - h / 2, w, h], fill: 1, tilt: [24, 0]};
};
