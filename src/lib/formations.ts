export type Position = "GK" | "DEF" | "MID" | "FWD";

export interface Slot {
  id: string;
  label: string;
  position: Position;
  x: number;
  y: number;
}

export type FormationName = "4-3-3" | "4-2-3-1" | "3-5-2";
export const formations: Record<FormationName, Slot[]> = {
  "4-3-3": [
    { id: "gk", label: "GK", position: "GK", x: 50, y: 6 },
    { id: "lb", label: "LB", position: "DEF", x: 14, y: 26 },
    { id: "lcb", label: "CB", position: "DEF", x: 37, y: 22 },
    { id: "rcb", label: "CB", position: "DEF", x: 63, y: 22 },
    { id: "rb", label: "RB", position: "DEF", x: 86, y: 26 },
    { id: "lcm", label: "CM", position: "MID", x: 28, y: 48 },
    { id: "cdm", label: "DM", position: "MID", x: 50, y: 40 },
    { id: "rcm", label: "CM", position: "MID", x: 72, y: 48 },
    { id: "lw", label: "LW", position: "FWD", x: 16, y: 74 },
    { id: "st", label: "ST", position: "FWD", x: 50, y: 82 },
    { id: "rw", label: "RW", position: "FWD", x: 84, y: 74 },
  ],
  "4-2-3-1": [
    { id: "gk", label: "GK", position: "GK", x: 50, y: 6 },
    { id: "lb", label: "LB", position: "DEF", x: 14, y: 26 },
    { id: "lcb", label: "CB", position: "DEF", x: 37, y: 22 },
    { id: "rcb", label: "CB", position: "DEF", x: 63, y: 22 },
    { id: "rb", label: "RB", position: "DEF", x: 86, y: 26 },
    { id: "ldm", label: "DM", position: "MID", x: 37, y: 42 },
    { id: "rdm", label: "DM", position: "MID", x: 63, y: 42 },
    { id: "lam", label: "LM", position: "MID", x: 18, y: 64 },
    { id: "cam", label: "AM", position: "MID", x: 50, y: 62 },
    { id: "ram", label: "RM", position: "MID", x: 82, y: 64 },
    { id: "st", label: "ST", position: "FWD", x: 50, y: 84 },
  ],
  "3-5-2": [
    { id: "gk", label: "GK", position: "GK", x: 50, y: 6 },
    { id: "lcb", label: "CB", position: "DEF", x: 26, y: 23 },
    { id: "cb", label: "CB", position: "DEF", x: 50, y: 20 },
    { id: "rcb", label: "CB", position: "DEF", x: 74, y: 23 },
    { id: "lwb", label: "LWB", position: "MID", x: 10, y: 52 },
    { id: "lcm", label: "CM", position: "MID", x: 32, y: 46 },
    { id: "cdm", label: "DM", position: "MID", x: 50, y: 38 },
    { id: "rcm", label: "CM", position: "MID", x: 68, y: 46 },
    { id: "rwb", label: "RWB", position: "MID", x: 90, y: 52 },
    { id: "lst", label: "ST", position: "FWD", x: 38, y: 80 },
    { id: "rst", label: "ST", position: "FWD", x: 62, y: 80 },
  ],
};
export const formationNames = Object.keys(formations) as FormationName[];
