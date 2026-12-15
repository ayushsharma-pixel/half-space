import type { Scenario } from "./schema";

export const exampleScenario: Scenario = {
  version: 2,
  title: "Pressing trap — four steps",
  pitch: { length: 40, width: 30 },
  teams: [
    { id: "A", name: "Team A", colour: "#E5432D", attacks: "right" },
    { id: "B", name: "Team B", colour: "#4DA3FF", attacks: "left" },
  ],
  players: [
    { id: "a1", team: "A", label: "1", number: 1, role: "FWD" },
    { id: "a2", team: "A", label: "2", number: 2, role: "MID" },
    { id: "b1", team: "B", label: "1", number: 1, role: "DEF" },
    { id: "b2", team: "B", label: "2", number: 2, role: "DEF" },
  ],
  keyframes: [
    {
      t: 0,
      players: [
        { id: "a1", x: 10, y: 10 },
        { id: "a2", x: 12, y: 12 },
        { id: "b1", x: 20, y: 10 },
        { id: "b2", x: 22, y: 12 },
      ],
      ball: { x: 10, y: 10 },
      caption: "B builds from the back; A's forwards angle their press",
      tag: "Step 1 — Trigger",
      highlight: "a1",
      links: [{ from: "a1", to: "a2", style: "dashed" }],
      zones: [{ x: 8, y: 8, width: 8, height: 8, label: "Trap zone", kind: "danger" }],
    },
    {
      t: 1.5,
      players: [
        { id: "a1", x: 16, y: 9 },
        { id: "a2", x: 14, y: 13 },
        { id: "b1", x: 18, y: 10 },
        { id: "b2", x: 21, y: 12 },
      ],
      ball: { x: 18, y: 10 },
      caption: "B's defender forced inside; A2 cuts the passing lane",
      tag: "Step 2 — Intercept",
      highlight: "a2",
      links: [
        { from: "a1", to: "b1", style: "solid" },
        { from: "a2", to: "b1", style: "broken" },
      ],
      zones: [{ x: 12, y: 8, width: 10, height: 10, label: "Interception zone", kind: "space" }],
    },
    {
      t: 3,
      players: [
        { id: "a1", x: 20, y: 8 },
        { id: "a2", x: 18, y: 14 },
        { id: "b1", x: 17, y: 11 },
        { id: "b2", x: 22, y: 11 },
      ],
      ball: { x: 20, y: 8 },
      caption: "Turnover! A1 wins the ball and drives forward",
      tag: "Step 3 — Turnover",
      highlight: "a1",
      links: [{ from: "a1", to: "a2", style: "dashed" }],
      zones: [{ x: 16, y: 6, width: 10, height: 10, label: "Counter zone", kind: "space" }],
    },
    {
      t: 4.5,
      players: [
        { id: "a1", x: 28, y: 6 },
        { id: "a2", x: 26, y: 12 },
        { id: "b1", x: 18, y: 10 },
        { id: "b2", x: 23, y: 11 },
      ],
      ball: { x: 28, y: 6 },
      caption: "Quick counter-attack developing towards goal",
      tag: "Step 4 — Counter",
      highlight: "a1",
      links: [{ from: "a1", to: "a2", style: "solid" }],
      zones: [{ x: 22, y: 4, width: 14, height: 12, label: "Finishing zone", kind: "space" }],
    },
  ],
};
