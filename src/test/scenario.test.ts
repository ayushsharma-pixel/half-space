import { describe, it, expect } from "vitest";
import {
  ScenarioSchema,
  checkScenarioSize,
  validateExplainerFields,
  validateScenario,
} from "@/lib/scenario/schema";
import { MAX_TEAM_SIZE_OPEN } from "@/lib/scenario/constants";
import { sampleScenario } from "@/lib/scenario/sample";
import type { Scenario } from "@/lib/scenario/schema";
import example from "../../docs/scenario-example.json";

describe("scenario schema", () => {
  it("validates example", () => {
    expect(ScenarioSchema.parse(example).version).toBe(2);
  });
  it("rejects wrong version", () => {
    expect(() => ScenarioSchema.parse({ ...example, version: 1 })).toThrow();
  });
  it("rejects bad pitch bounds", () => {
    expect(() => ScenarioSchema.parse({ ...example, pitch: { length: 10, width: 10 } })).toThrow();
  });
  it("rejects missing ball", () => {
    const kf = example.keyframes[0];
    const bad = { ...example, keyframes: [{ ...kf, ball: undefined }] };
    expect(() => ScenarioSchema.parse(bad)).toThrow();
  });
  it("size check", () => {
    expect(() => checkScenarioSize(2000000)).toThrow();
    expect(() => checkScenarioSize(100)).not.toThrow();
  });
});

describe("sampleScenario", () => {
  const sc = example as unknown as Scenario;
  it("interpolates midpoint", () => {
    const r = sampleScenario(sc, 0.5);
    const p = r.players.find((x) => x.id === "p1")!;
    expect(p.x).toBeCloseTo(15);
  });
  it("clamps before first", () => {
    const r = sampleScenario(sc, -1);
    expect(r.t).toBe(0);
  });
  it("clamps after last", () => {
    const r = sampleScenario(sc, 5);
    expect(r.t).toBe(1);
  });
  it("facing attack direction before moving", () => {
    const r = sampleScenario(sc, 0);
    const p2 = r.players.find((x) => x.id === "p2")!;
    expect(Math.abs(p2.facing - Math.PI) < 1e-9).toBe(true);
  });
  it("speed levels", () => {
    const r = sampleScenario(sc, 0.5);
    expect(r.players[0].level).toBeDefined();
  });
});

describe("validateExplainerFields", () => {
  const base: Scenario = {
    ...example,
    keyframes: example.keyframes.map((kf) => ({ ...kf, caption: "ok" })),
  } as unknown as Scenario;
  it("accepts valid links, zones and highlight", () => {
    const good = {
      ...base,
      keyframes: [
        {
          ...base.keyframes[0],
          highlight: "p1",
          links: [{ from: "p1", to: "p2", style: "dashed" as const }],
          zones: [{ x: 1, y: 1, width: 2, height: 2, label: "Z", kind: "space" as const }],
        },
      ],
    } as unknown as Scenario;
    expect(validateExplainerFields(good)).toEqual([]);
  });
  it("rejects unknown highlight", () => {
    const bad = {
      ...base,
      keyframes: [{ ...base.keyframes[0], highlight: "nope" }],
    } as unknown as Scenario;
    expect(validateExplainerFields(bad)).toContainEqual(
      expect.stringContaining("unknown player nope"),
    );
  });
  it("rejects unknown link from and to", () => {
    const bad = {
      ...base,
      keyframes: [
        { ...base.keyframes[0], links: [{ from: "nope", to: "p2", style: "solid" as const }] },
      ],
    } as unknown as Scenario;
    expect(validateExplainerFields(bad)).toContainEqual(
      expect.stringContaining("link from unknown player nope"),
    );
    const bad2 = {
      ...base,
      keyframes: [
        { ...base.keyframes[0], links: [{ from: "p1", to: "nope", style: "solid" as const }] },
      ],
    } as unknown as Scenario;
    expect(validateExplainerFields(bad2)).toContainEqual(
      expect.stringContaining("link to unknown player nope"),
    );
  });
  it("rejects zone outside pitch", () => {
    const bad = {
      ...base,
      keyframes: [
        {
          ...base.keyframes[0],
          zones: [{ x: 90, y: 1, width: 2, height: 2, label: "Z", kind: "space" as const }],
        },
      ],
    } as unknown as Scenario;
    expect(validateExplainerFields(bad)).toContainEqual(expect.stringContaining("outside pitch"));
  });
});

describe("scenario strict keyframes and validation", () => {
  const base = example as unknown as Scenario;
  it("rejects a keyframe missing a player", () => {
    const s: Scenario = {
      ...base,
      keyframes: [
        base.keyframes[0],
        { ...base.keyframes[1], players: [base.keyframes[1].players[0]] },
      ],
    } as unknown as Scenario;
    expect(validateScenario(s).some((e) => e.includes("missing"))).toBe(true);
  });
  it("rejects duplicate player ids", () => {
    const s: Scenario = {
      ...base,
      players: [...base.players, { ...base.players[0] }],
    } as unknown as Scenario;
    expect(validateScenario(s).some((e) => e.includes("duplicate"))).toBe(true);
  });
  it("rejects times that do not strictly increase", () => {
    const s: Scenario = {
      ...base,
      keyframes: [base.keyframes[0], { ...base.keyframes[1], t: 0 }],
    } as unknown as Scenario;
    expect(validateScenario(s).some((e) => e.includes("strictly increase"))).toBe(true);
  });
  it("rejects NaN time", () => {
    const s: Scenario = {
      ...base,
      keyframes: [base.keyframes[0], { ...base.keyframes[1], t: NaN }],
    } as unknown as Scenario;
    expect(validateScenario(s).some((e) => e.includes("finite"))).toBe(true);
  });
  it("rejects team size above MAX_TEAM_SIZE_OPEN", () => {
    const players = Array.from({ length: MAX_TEAM_SIZE_OPEN + 1 }, (_, i) => ({
      id: `a${i}`,
      team: "A",
      label: String(i + 1),
      number: i + 1,
    }));
    const s: Scenario = {
      ...base,
      players,
      keyframes: base.keyframes.map((kf) => ({
        ...kf,
        players: players.map((p) => ({ id: p.id, x: 10, y: 10 })),
      })),
    } as unknown as Scenario;
    expect(validateScenario(s).some((e) => e.includes(String(MAX_TEAM_SIZE_OPEN)))).toBe(true);
  });
  it("rejects speedLimits with amber >= red", () => {
    const s: Scenario = {
      ...base,
      speedLimits: { p1: { amber: 5, red: 5 } },
    } as unknown as Scenario;
    expect(validateScenario(s).length).toBeGreaterThan(0);
  });
  it("rejects speedLimits with red above 11", () => {
    const s: Scenario = {
      ...base,
      speedLimits: { p1: { amber: 9, red: 12 } },
    } as unknown as Scenario;
    expect(validateScenario(s).length).toBeGreaterThan(0);
  });
  it("accepts valid speedLimits", () => {
    const s: Scenario = {
      ...base,
      speedLimits: { p1: { amber: 4, red: 9 } },
    } as unknown as Scenario;
    expect(validateScenario(s).length).toBe(0);
  });
  it("byte size check", () => {
    expect(() => checkScenarioSize(2000000)).toThrow();
    expect(() => checkScenarioSize(100)).not.toThrow();
  });
});

describe("limit precedence", () => {
  const mk = (
    distance: number,
    role: Scenario["players"][0]["role"],
    limits?: Record<string, { amber: number; red: number }>,
  ) =>
    ({
      version: 2,
      title: "t",
      pitch: { length: 40, width: 30 },
      teams: [
        { id: "A", name: "A", colour: "#E5432D", attacks: "right" },
        { id: "B", name: "B", colour: "#4DA3FF", attacks: "left" },
      ],
      players: [{ id: "p1", team: "A", label: "1", number: 9, role }],
      keyframes: [
        { t: 0, players: [{ id: "p1", x: 0, y: 10 }], ball: { x: 0, y: 10 } },
        { t: 1, players: [{ id: "p1", x: distance, y: 10 }], ball: { x: distance, y: 10 } },
      ],
      speedLimits: limits,
    }) as unknown as Scenario;
  it("scenario overrides role default", () => {
    const r = sampleScenario(mk(9.2, "FWD", { p1: { amber: 4, red: 5 } }), 0.5);
    expect(r.players[0].level).toBe("red");
  });
  it("role default overrides general", () => {
    const rFwd = sampleScenario(mk(9.7, "FWD"), 0.5);
    const rGen = sampleScenario(mk(9.7, undefined), 0.5);
    expect(rFwd.players[0].level).toBe("amber");
    expect(rGen.players[0].level).toBe("red");
  });
});

describe("speed levels", () => {
  const mk = (distance: number) =>
    ({
      version: 2,
      title: "t",
      pitch: { length: 40, width: 30 },
      teams: [
        { id: "A", name: "A", colour: "#E5432D", attacks: "right" },
        { id: "B", name: "B", colour: "#4DA3FF", attacks: "left" },
      ],
      players: [{ id: "p1", team: "A", label: "1", number: 9, role: "FWD" }],
      keyframes: [
        { t: 0, players: [{ id: "p1", x: 0, y: 10 }], ball: { x: 0, y: 10 } },
        { t: 1, players: [{ id: "p1", x: distance, y: 10 }], ball: { x: distance, y: 10 } },
      ],
    }) as unknown as Scenario;
  it("ok", () => {
    expect(sampleScenario(mk(2), 0.5).players[0].level).toBe("ok");
  });
  it("amber", () => {
    expect(sampleScenario(mk(9), 0.5).players[0].level).toBe("amber");
  });
  it("red", () => {
    expect(sampleScenario(mk(10.5), 0.5).players[0].level).toBe("red");
  });
});

describe("violation message text", () => {
  it("states the numbers", () => {
    const s = {
      version: 2,
      title: "t",
      pitch: { length: 40, width: 30 },
      teams: [
        { id: "A", name: "A", colour: "#E5432D", attacks: "right" },
        { id: "B", name: "B", colour: "#4DA3FF", attacks: "left" },
      ],
      players: [{ id: "p1", team: "A", label: "1", number: 9, role: "FWD" }],
      keyframes: [
        { t: 0, players: [{ id: "p1", x: 0, y: 10 }], ball: { x: 0, y: 10 } },
        { t: 1, players: [{ id: "p1", x: 10.5, y: 10 }], ball: { x: 10.5, y: 10 } },
      ],
    } as unknown as Scenario;
    const r = sampleScenario(s, 0.5);
    expect(r.violations).toHaveLength(1);
    expect(r.violations[0]).toMatch(
      /Player 9 \(FWD\) averages 10\.5 m\/s between 0\.0 and 1\.0 s \(limit 10\.0\)/,
    );
  });
});

describe("facing at standstill keeps last direction", () => {
  it("keeps last direction at standstill", () => {
    const s = {
      version: 2,
      title: "t",
      pitch: { length: 40, width: 30 },
      teams: [
        { id: "A", name: "A", colour: "#E5432D", attacks: "right" },
        { id: "B", name: "B", colour: "#4DA3FF", attacks: "left" },
      ],
      players: [{ id: "p1", team: "A", label: "1", number: 1 }],
      keyframes: [
        { t: 0, players: [{ id: "p1", x: 0, y: 10 }], ball: { x: 0, y: 10 } },
        { t: 1, players: [{ id: "p1", x: 10, y: 10 }], ball: { x: 10, y: 10 } },
        { t: 2, players: [{ id: "p1", x: 10, y: 10 }], ball: { x: 10, y: 10 } },
      ],
    } as unknown as Scenario;
    const r = sampleScenario(s, 1.5);
    expect(Math.abs(r.players[0].facing - 0) < 1e-9).toBe(true);
  });
});
