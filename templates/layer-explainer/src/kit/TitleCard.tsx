import React from "react";
import {interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {BRAND} from "../brand";
import {LayerArt} from "./Panel";
import {Canvas} from "./Canvas";
import {glide, settle} from "./anim";
import {layer} from "./stage";

// Section card (the brand's display face): an oversized numeral in a tone just off the canvas, the title on
// one line set on the numeral's baseline and typed on word by word, and the table it opens bleeding up from the
// bottom edge, tilted away, so the next shot reads as the camera moving into it.
export const TitleCard: React.FC<{number?: string; text: string; perWord?: number; panel?: string; bare?: boolean}> = ({
  number,
  text,
  perWord = 5,
  panel,
  bare,
}) => {
  const t = useCurrentFrame();
  const {width: W, height: H, durationInFrames} = useVideoConfig();
  const words = text.split(" ");
  const size = W * 0.05;
  const base = H * 0.5; // shared baseline of numeral and title
  const numSize = H * 0.56;
  const p = panel ? layer(panel) : null;
  const pw = W * 0.8;
  const rise = interpolate(t, [0, durationInFrames], [0, -H * 0.05], {extrapolateRight: "clamp"});
  // bare: only the type, over the scene's own canvas and panel; it fades as the camera starts to move.
  const Wrap: React.FC<{children: React.ReactNode}> = ({children}) =>
    bare ? (
      <div style={{position: "absolute", inset: 0, opacity: interpolate(t, [durationInFrames - 34, durationInFrames - 22], [1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}}>
        {children}
      </div>
    ) : (
      <Canvas>{children}</Canvas>
    );
  return (
    <Wrap>
      {number ? (
        <div
          style={{
            position: "absolute",
            left: W * 0.09,
            top: base - numSize * 0.8,
            fontFamily: BRAND.font.display,
            fontSize: numSize,
            lineHeight: 1,
            color: "#D2D2D2",
            translate: `0px ${interpolate(t, [0, 40], [24, 0], {extrapolateRight: "clamp", easing: settle})}px`,
          }}
        >
          {number.replace(".", "")}
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: number ? W * 0.27 : 0,
          right: number ? undefined : 0,
          top: base - size * 0.82,
          display: "flex",
          justifyContent: number ? "flex-start" : "center",
          gap: size * 0.26,
          fontFamily: BRAND.font.display,
          fontSize: size,
          lineHeight: 1,
          color: "#232323",
          whiteSpace: "nowrap",
        }}
      >
        {words.map((w, i) => {
          const start = 6 + i * perWord;
          const ink = Math.round(interpolate(t, [start, start + 14], [184, 35], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}));
          return (
            <span
              key={i}
              style={{
                opacity: interpolate(t, [start, start + 9], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}),
                // Each word lands blurred and pale, then sharpens and darkens as it settles.
                filter: `blur(${interpolate(t, [start, start + 12], [size * 0.06, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}px)`,
                color: `rgb(${ink},${ink},${ink})`,
                translate: `0px ${interpolate(t, [start, start + 12], [size * 0.16, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: settle,
                })}px`,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
      {p ? (
        <div style={{position: "absolute", inset: 0, perspective: 3000, overflow: "hidden"}}>
          <div
            style={{
              position: "absolute",
              left: (W - pw) / 2,
              top: H * 0.66,
              width: pw,
              height: (pw * p.size[1]) / p.size[0] + pw * 0.06,
              padding: pw * 0.026,
              boxSizing: "border-box",
              borderRadius: 34,
              background: "#FFFFFF",
              boxShadow: "0 0 0 3px rgba(0,0,0,0.045), 0 10px 24px -12px rgba(0,0,0,0.18)",
              transformOrigin: "50% 0%",
              transform: `translateY(${rise}px) rotateX(${interpolate(t, [0, durationInFrames], [26, 20], {easing: glide})}deg)`,
            }}
          >
            <div style={{position: "relative", width: "100%", aspectRatio: `${p.size[0]} / ${p.size[1]}`, overflow: "hidden"}}>
              <div style={{position: "absolute", left: 0, top: 0, transform: `scale(${(pw * (1 - 0.052)) / p.size[0]})`, transformOrigin: "0 0"}}>
                <LayerArt name={panel!} />
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </Wrap>
  );
};
