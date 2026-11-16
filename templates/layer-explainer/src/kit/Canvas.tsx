import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {wander} from "./anim";

// The grey page every shot sits on: light at the top, darker into the lower corners (measured from the
// reference: #F2F2F2 top centre, #D2D2D2 corners). Fine grain on top of the gradient only, so it never bands.
export const Canvas: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(120% 90% at 50% 0%, #F2F2F2 0%, #ECECEC 45%, #DCDCDC 80%, #D2D2D2 100%)",
    }}
  >
    <AbsoluteFill style={{opacity: 0.05, mixBlendMode: "multiply"}}>
      <svg width="100%" height="100%">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
    {children}
  </AbsoluteFill>
);

// Type-only shots (agenda, spectrum card) breathe with the same wander as the panel camera.
export const Drift: React.FC<{amount?: number; children: React.ReactNode}> = ({amount = 0.6, children}) => {
  const d = wander(useCurrentFrame(), amount);
  return <AbsoluteFill style={{translate: `${d.x}px ${d.y}px`, scale: String(d.s)}}>{children}</AbsoluteFill>;
};
