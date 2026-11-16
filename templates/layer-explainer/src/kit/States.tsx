import React from "react";
import {interpolate, useCurrentFrame} from "remotion";
import {PanelLayer, fadeIn} from "./Panel";
import {glide} from "./anim";
import {PANEL_PAD, Rect, layer, contentH} from "./stage";

// Panel states in order [frame, layer name]; each fades in over the one before, then the one below drops out.
export const States: React.FC<{list: [number, string][]; fade?: number}> = ({list, fade = 14}) => {
  const t = useCurrentFrame();
  return (
    <>
      {list.map(([at, name], i) => {
        const next = list[i + 1]?.[0];
        const shown = (i === 0 || t >= at) && (next === undefined || t < next + fade);
        // Crossfade: the state below fades out as the next fades in, so two tables never sit on top of each other.
        const opacity = (i === 0 ? 1 : fadeIn(t, at, fade)) * (next === undefined ? 1 : 1 - fadeIn(t, next, fade));
        return shown ? <PanelLayer key={i} name={name} opacity={opacity} /> : null;
      })}
    </>
  );
};

// Card height that follows the state on top: held while a state shows, eased only during the fade to the next.
export const heightOf = (list: [number, string][], t: number, fade = 14) => {
  const h = list.map(([, n]) => contentH(n) + PANEL_PAD * 2);
  let out = h[0];
  list.forEach(([at], i) => {
    // Half a fade late, so the old table is already faint when the card shrinks past it.
    if (i > 0) out += (h[i] - h[i - 1]) * interpolate(t, [at + fade / 2, at + fade * 1.5], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: glide});
  });
  return out;
};

// Pro and site layers: size of their panel, and a rect from their capture (page px at 3x) into panel-node px.
export const proPanel = (name: string) => {
  const l = layer(name);
  return {w: l.size[0] + PANEL_PAD * 2, h: l.size[1] + PANEL_PAD * 2, whole: [0, 0, l.size[0] + PANEL_PAD * 2, l.size[1] + PANEL_PAD * 2] as Rect};
};

export const proRect = (name: string, key: string): Rect => {
  const r = layer(name).rects as unknown as Record<string, number[]>;
  const [ox, oy] = r.clipOrigin ?? [0, 0];
  const [x, y, w, h] = r[key];
  return [x - ox + PANEL_PAD, y - oy + PANEL_PAD, w, h];
};
