import { describe, it, expect } from "vitest";
import { generateLayout } from "@/lib/layout";
import type { Scenario } from "@/lib/scenario/schema";
import { validateScenario } from "@/lib/scenario/schema";
import example from "../../docs/scenario-example.json";

describe("generateLayout", () => {
  for (let n = 1; n <= 6; n++) {
    it(`places ${n} players inside pitch`, () => {
      const res = generateLayout(n, "right", { length: 40, width: 30 });
      expect(res.length).toBe(n);
      for (const p of res) {
        expect(p.x).toBeGreaterThan(0);
        expect(p.x).toBeLessThan(40);
        expect(p.y).toBeGreaterThan(0);
        expect(p.y).toBeLessThan(30);
      }
    });
    it(`no overlaps for ${n} players`, () => {
      const res = generateLayout(n, "right", { length: 40, width: 30 });
      for (let i = 0; i < res.length; i++) {
        for (let j = i + 1; j < res.length; j++) {
          expect(res[i].x === res[j].x && res[i].y === res[j].y).toBe(false);
        }
      }
    });
    it(`facing correct for ${n} players (left/right)`, () => {
      const right = generateLayout(n, "right", { length: 40, width: 30 });
      const left = generateLayout(n, "left", { length: 40, width: 30 });
      for (const p of right) expect(p.facing).toBe(0);
      for (const p of left) expect(p.facing).toBe(Math.PI);
    });
  }
});

describe("team counters", () => {
  const base = example as unknown as Scenario;
  it("adding a player across every keyframe keeps strict keyframes valid", () => {
    const teamSize = base.players.filter((p) => p.team === "A").length + 1;
    const newId = "a" + teamSize;
    const pos = generateLayout(1, "right", base.pitch)[0];
    const s: Scenario = {
      ...base,
      players: [
        ...base.players,
        { id: newId, team: "A", label: String(teamSize), number: teamSize },
      ],
      keyframes: base.keyframes.map((kf) => ({
        ...kf,
        players: [...kf.players, { id: newId, x: pos.x, y: pos.y }],
      })),
    } as unknown as Scenario;
    expect(validateScenario(s)).toEqual([]);
  });
  it("removing a player across every keyframe keeps strict keyframes valid", () => {
    const id = "p1";
    const s: Scenario = {
      ...base,
      players: base.players.filter((p) => p.id !== id),
      keyframes: base.keyframes.map((kf) => ({
        ...kf,
        players: kf.players.filter((p) => p.id !== id),
      })),
    } as unknown as Scenario;
    expect(validateScenario(s)).toEqual([]);
  });
  it("scenario stays valid after changing team size", () => {
    const s: Scenario = {
      ...base,
      players: base.players.filter((p) => p.id !== "p2"),
      keyframes: base.keyframes.map((kf) => ({
        ...kf,
        players: kf.players.filter((p) => p.id !== "p2"),
      })),
    } as unknown as Scenario;
    expect(validateScenario(s)).toEqual([]);
  });
  it("scenario stays valid after changing pitch preset", () => {
    const s: Scenario = {
      ...base,
      pitch: { length: 60, width: 40 },
    } as unknown as Scenario;
    expect(validateScenario(s)).toEqual([]);
  });
});
