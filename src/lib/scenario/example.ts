import type { Scenario } from "./schema";

export const exampleScenario: Scenario = {
  version: 2,
  title: "Give-and-go against a press",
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
    },
    {
      t: 1,
      players: [
        { id: "a1", x: 18, y: 10 },
        { id: "a2", x: 14, y: 12 },
        { id: "b1", x: 19, y: 10 },
        { id: "b2", x: 21, y: 12 },
      ],
      ball: { x: 18, y: 10 },
    },
    {
      t: 2,
      players: [
        { id: "a1", x: 16, y: 12 },
        { id: "a2", x: 24, y: 10 },
        { id: "b1", x: 17, y: 11 },
        { id: "b2", x: 23, y: 11 },
      ],
      ball: { x: 24, y: 10 },
    },
  ],
};
