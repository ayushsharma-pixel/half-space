import { describe, it, expect } from "vitest";
import { ScenarioSchema, checkScenarioSize, validateExplainerFields } from "@/lib/scenario/schema";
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
