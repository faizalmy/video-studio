// Shared geometry for the stage layers. All rects are in layer px: [x, y, width, height] from the top-left of the
// panel content. A layer is either a captured image (`file` in public/layers/, from your own capture) or a React
// node (`render`, the placeholder table in ../PlaceholderTable.tsx). This registry is the only seam between the kit
// and what it shows: swap a layer's `render` for a `file` and every scene keeps working.
import type React from "react";
import {PLACEHOLDER_LAYERS} from "../PlaceholderTable";

export type Rect = [number, number, number, number];

export type LayerInfo = {
  file?: string; // public/layers/<file>, a capture at `scale`
  render?: () => React.ReactNode; // or a drawn layer, `size` px
  kind: "panel" | "cutout" | "element";
  size: [number, number];
  atInPanel?: [number, number];
  rects?: {
    panel?: Rect;
    toolbar: Rect;
    search: Rect;
    statusFilter: Rect;
    addNew: Rect;
    headerRow: Rect;
    footer: Rect | null;
    rows: Rect[];
    rowActions: Rect[];
    columns: Record<string, {header: Rect; cells: Rect; all: Rect}>;
  };
  items?: Rect[]; // a menu's item rows, layer px inside the cut-out
};

export const manifest: {scale: number; layers: Record<string, LayerInfo>} = {scale: 3, layers: PLACEHOLDER_LAYERS};

// Height of a panel's content; its image may be larger by a capture margin around it.
export const contentH = (name: string) => {
  const r = layer(name).rects;
  return r?.panel?.[3] ?? layer(name).size[1];
};

export const layer = (name: string) => {
  const l = manifest.layers[name];
  if (!l) throw new Error(`No layer ${name} in the stage registry`);
  return l;
};

// The white app panel: layer content plus this margin on every side.
export const PANEL_PAD = 96;
export const PANEL_W = 3456 + PANEL_PAD * 2;
export const PANEL_H = Math.max(...Object.values(manifest.layers).filter((l) => l.kind === "panel").map((l) => l.size[1])) + PANEL_PAD * 2;

// A rect inside the panel content, moved into panel-node coordinates (adds the margin).
export const inPanel = ([x, y, w, h]: Rect): Rect => [x + PANEL_PAD, y + PANEL_PAD, w, h];

export const col = (state: string, name: string, part: "header" | "cells" | "all" = "all") =>
  inPanel(layer(state).rects!.columns[name][part]);

export const WHOLE: Rect = [0, 0, PANEL_W, contentH("panel-state0") + PANEL_PAD * 2];
