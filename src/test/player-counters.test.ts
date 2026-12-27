import { describe, expect, it } from "vitest";
import type { Scenario } from "@/lib/scenario/schema";
import { MAX_TEAM_SIZE_OPEN } from "@/lib/scenario/constants";
import { addPlayer, removePlayer } from "@/lib/scenario/edit";
import { validateScenario } from "@/lib/scenario/schema";

function mkScenario(): Scenario {
  return {
    version: 2,
    title: "counter test",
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
        t: 2,
        players: [
          { id: "a1", x: 18, y: 9 },
          { id: "a2", x: 16, y: 13 },
          { id: "b1", x: 18, y: 10 },
          { id: "b2", x: 21, y: 12 },
        ],
        ball: { x: 18, y: 10 },
      },
    ],
  };
}

function fillTeam(scenario: Scenario, teamId: "A" | "B", n: number): Scenario {
  let s = scenario;
  while (s.players.filter((p) => p.team === teamId).length < n) {
    const res = addPlayer(s, teamId);
    if ("error" in res) throw new Error(res.error);
    s = res.scenario;
  }
  return s;
}

describe("addPlayer", () => {
  it("adds a non-overlapping player to every keyframe with the next free number", () => {
    const res = addPlayer(mkScenario(), "A");
    expect("error" in res).toBe(false);
    if ("error" in res) throw new Error(res.error);
    const next = res.scenario;
    const teamA = next.players.filter((p) => p.team === "A");
    expect(teamA).toHaveLength(3);
    const added = teamA.find((p) => p.number === 3);
    expect(added).toBeDefined();
    expect(added!.id).toBe("a3");
    for (const kf of next.keyframes) {
      const placed = kf.players.find((p) => p.id === added!.id);
      expect(placed).toBeDefined();
      for (const other of kf.players) {
        if (other.id === added!.id) continue;
        expect(Math.hypot(placed!.x - other.x, placed!.y - other.y)).toBeGreaterThanOrEqual(2);
      }
      expect(placed!.x).toBeGreaterThanOrEqual(0);
      expect(placed!.x).toBeLessThanOrEqual(next.pitch.length);
      expect(placed!.y).toBeGreaterThanOrEqual(0);
      expect(placed!.y).toBeLessThanOrEqual(next.pitch.width);
    }
    expect(validateScenario(next)).toEqual([]);
  });

  it("gives team B a next free number on its own sequence", () => {
    const res = addPlayer(mkScenario(), "B");
    if ("error" in res) throw new Error(res.error);
    const teamB = res.scenario.players.filter((p) => p.team === "B");
    expect(teamB).toHaveLength(3);
    expect(teamB.some((p) => p.number === 3 && p.id === "b3")).toBe(true);
    expect(validateScenario(res.scenario)).toEqual([]);
  });

  it("refuses to add beyond MAX_TEAM_SIZE_OPEN", () => {
    const full = fillTeam(mkScenario(), "A", MAX_TEAM_SIZE_OPEN);
    expect(full.players.filter((p) => p.team === "A")).toHaveLength(MAX_TEAM_SIZE_OPEN);
    const res = addPlayer(full, "A");
    expect("error" in res).toBe(true);
    if (!("error" in res)) throw new Error("expected an error");
    expect(res.error).toMatch(/maximum/i);
  });
});

describe("removePlayer", () => {
  it("removes the player from every keyframe and reports no distinct movement for a newcomer", () => {
    const added = addPlayer(mkScenario(), "A");
    if ("error" in added) throw new Error(added.error);
    const res = removePlayer(added.scenario, added.playerId);
    if ("error" in res) throw new Error(res.error);
    expect(res.scenario.players.some((p) => p.id === added.playerId)).toBe(false);
    for (const kf of res.scenario.keyframes) {
      expect(kf.players.some((p) => p.id === added.playerId)).toBe(false);
      expect(kf.players).toHaveLength(res.scenario.players.length);
    }
    expect(res.distinctMovement).toBe(false);
    expect(validateScenario(res.scenario)).toEqual([]);
  });

  it("reports distinct movement when the player moved between keyframes", () => {
    const base = addPlayer(mkScenario(), "A");
    if ("error" in base) throw new Error(base.error);
    const moved: Scenario = {
      ...base.scenario,
      keyframes: base.scenario.keyframes.map((kf, i) => ({
        ...kf,
        players: kf.players.map((p) =>
          p.id === base.playerId ? { ...p, x: p.x + i * 10, y: p.y + i * 4 } : p,
        ),
      })),
    };
    const res = removePlayer(moved, base.playerId);
    if ("error" in res) throw new Error(res.error);
    expect(res.distinctMovement).toBe(true);
    expect(res.scenario.players.some((p) => p.id === base.playerId)).toBe(false);
    for (const kf of res.scenario.keyframes) {
      expect(kf.players).toHaveLength(res.scenario.players.length);
    }
  });

  it("refuses to remove a player when it would empty a team", () => {
    const aIds = new Set(
      mkScenario()
        .players.filter((p) => p.team === "A")
        .map((p) => p.id),
    );
    const twoA: Scenario = {
      ...mkScenario(),
      players: mkScenario().players.filter((p) => p.team !== "A"),
      keyframes: mkScenario().keyframes.map((kf) => ({
        ...kf,
        players: kf.players.filter((p) => !aIds.has(p.id)),
      })),
    };
    // twoA has only team B with two players; removing b1 leaves B with one, which is allowed.
    const res = removePlayer(twoA, "b1");
    if ("error" in res) throw new Error(res.error);
    expect(res.scenario.players.some((p) => p.id === "b1")).toBe(false);
    const onlyB: Scenario = {
      ...twoA,
      players: twoA.players.filter((p) => p.id === "b1"),
      keyframes: twoA.keyframes.map((kf) => ({
        ...kf,
        players: kf.players.filter((p) => p.id === "b1"),
      })),
    };
    const res2 = removePlayer(onlyB, "b1");
    expect("error" in res2).toBe(true);
    if (!("error" in res2)) throw new Error("expected an error");
    expect(res2.error).toMatch(/at least one/i);
  });
});
