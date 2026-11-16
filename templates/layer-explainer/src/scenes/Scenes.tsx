import React from "react";
import {Sequence, useCurrentFrame} from "remotion";
import {Canvas} from "../kit/Canvas";
import {Band, Bracket, Wash} from "../kit/Callouts";
import {CameraKey, Panel, bleed} from "../kit/Panel";
import {CellMorph, morphEnd} from "../kit/Morph";
import {Cursor, Pop, centre, part} from "../kit/Pieces";
import {States, heightOf} from "../kit/States";
import {TitleCard} from "../kit/TitleCard";
import {life, lerp} from "../kit/anim";
import {words} from "../kit/beat";
import {PANEL_PAD, WHOLE, col, inPanel, layer} from "../kit/stage";
import {TOTAL_TEXT} from "../PlaceholderTable";

// A beat that opens on a section card during its silent pre-roll; the scene runs underneath from frame 0, its camera
// opening on bleed(), so the card's table and the shot's table are one object (no cut).
export const Carded: React.FC<{n: number; number: string; text: string; children: React.ReactNode}> = ({n, number, text, children}) => (
  <>
    {children}
    <Sequence name={`Card: ${number} ${text}`} durationInFrames={words(n).voiceFrom}>
      <TitleCard number={number} text={text} bare />
    </Sequence>
  </>
);

// Beat 1: the plain table, pushed in; on "same plain text" everything but one row goes soft; then the table changes
// cell by cell (status chips grow in, the balance slides to its right-aligned place) and a bracket marks the total.
export const B1: React.FC = () => {
  const t = useCurrentFrame();
  const w = words(1);
  const v = w.voiceFrom;
  const plain = w.at("plain table");
  const same = w.at("same plain text");
  const chip = w.at("chip");
  const nums = w.at("line up");
  const total = w.at("a total");
  const N = layer("panel-state0").rects!.rows.length;
  // [start, from, to, columns, push]: each morph's States swap lands when its last row has settled
  const morphs: [number, string, string, string[], number][] = [
    [chip - 6, "panel-state0", "panel-state1", ["Status"], 30],
    [nums, "panel-state1", "panel-state2", ["Balance"], 110],
  ];
  const list: [number, string][] = [[0, "panel-state0"], ...morphs.map(([at, , to]) => [morphEnd(at, N), to] as [number, string])];
  const row1 = inPanel(layer("panel-state0").rects!.rows[1]);
  const totalCell: [number, number, number, number] = [TOTAL_TEXT[0] + PANEL_PAD, TOTAL_TEXT[1] + PANEL_PAD, TOTAL_TEXT[2], TOTAL_TEXT[3]];
  const camera: CameraKey[] = [
    bleed(0),
    bleed(v - 20, 0.05),
    {at: v + 8, rect: WHOLE, fill: 0.8, tilt: [5, -3]},
    {at: plain + 12, rect: WHOLE, fill: 0.88},
    {at: same, rect: inPanel([0, 300, 3456, 560]), fill: 0.95},
    {at: chip - 20, rect: WHOLE, fill: 0.9},
    {at: chip + 20, rect: inPanel([700, 150, 2400, 1150]), fill: 0.95},
    {at: nums - 10, rect: inPanel([700, 150, 2400, 1150]), fill: 0.95},
    {at: nums + 20, rect: inPanel([1700, 150, 1756, 1000]), fill: 0.95},
    {at: total, rect: inPanel([1900, 700, 1556, 760]), fill: 1},
    {at: w.total, rect: inPanel([1800, 640, 1656, 820]), fill: 1},
  ];
  return (
    <Carded n={1} number="1." text="The data shapes the table">
      <Canvas>
        <Panel camera={camera} height={heightOf(list, t)} focus={{rect: row1, blur: lerp(t, [same, same + 15, chip - 20, chip - 8], [0, 10, 10, 0])}}>
          <States list={list} />
          {morphs.map(([at, from, to, columns, push]) => (
            <CellMorph key={at} from={from} to={to} columns={columns} at={at} push={push} />
          ))}
          <Wash rect={col("panel-state1", "Status", "cells")} progress={life(t, chip + 30, nums, 8, 8)} />
          <Band rect={col("panel-state2", "Balance", "cells")} draw={lerp(t, [nums + 34, nums + 44], [0, 1])} opacity={lerp(t, [total - 12, total - 4], [1, 0])} />
          <Bracket rect={totalCell} pad={22} progress={life(t, total, w.total + 20)} />
        </Panel>
      </Canvas>
    </Carded>
  );
};

// Beat 2: the status filter opens its menu as a cut-out that rises in place; the cursor picks a status, a bracket
// marks the item on its word, and the table crossfades to the filtered state.
export const B2: React.FC = () => {
  const t = useCurrentFrame();
  const w = words(2);
  const S = "panel-state2";
  const filterAt = w.at("the filter");
  const open = w.at("opens its menu");
  const pick = w.at("pick a status");
  const follows = w.at("table follows");
  const filter = centre(part(S, "statusFilter"));
  const pop = layer("pop-status");
  const item = pop.items![2];
  const itemRect: [number, number, number, number] = [pop.atInPanel![0] + item[0] + PANEL_PAD, pop.atInPanel![1] + item[1] + PANEL_PAD, item[2], item[3]];
  const itemC = centre(itemRect);
  const list: [number, string][] = [[0, S], [pick + 8, "panel-state3"]];
  const near = inPanel([-60, -80, 2100, 1180]);
  return (
    <Canvas>
      <Panel
        height={heightOf(list, t)}
        camera={[
          {at: 0, rect: inPanel([1700, 640, 1756, 820]), fill: 1},
          {at: filterAt, rect: near, fill: 0.95, tilt: [4, -3]},
          {at: pick + 10, rect: near, fill: 0.95},
          {at: follows + 10, rect: WHOLE, fill: 0.88, tilt: [5, -3]},
          {at: w.total, rect: WHOLE, fill: 0.9},
        ]}
      >
        <States list={list} />
        <Pop name="pop-status" from={open} to={pick + 14} />
        <Bracket rect={itemRect} pad={8} progress={life(t, pick - 4, pick + 14, 6, 6)} />
        <Cursor
          from={filterAt - 10}
          to={follows + 20}
          keys={[
            [filterAt - 10, filter[0] + 360, filter[1] + 420],
            [open - 4, filter[0], filter[1]],
            [pick - 12, filter[0] + 40, filter[1] + 80],
            [pick - 2, itemC[0] - 200, itemC[1]],
          ]}
          clicks={[open - 2, pick]}
        />
      </Panel>
    </Canvas>
  );
};

export const SCENES: Record<number, React.FC> = {1: B1, 2: B2};
