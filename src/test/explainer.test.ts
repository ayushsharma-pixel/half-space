import { describe, it, expect } from "vitest";
import type { Scenario } from "@/lib/scenario/schema";
import type { Link } from "@/lib/scenario/schema";
import { sampleScenario } from "@/lib/scenario/sample";
import {
  annotationsAt,
  linkSegments,
  tiltProject,
  tiltUnproject,
  DEFAULT_TILT,
} from "@/lib/explainer";

const scenario: Scenario = {
  version: 2,
  title: "Test",
  pitch: { length: 40, width: 30 },
  teams: [
    { id: "A", name: "Team A", colour: "#E5432D", attacks: "right" },
    { id: "B", name: "Team B", colour: "#4DA3FF", attacks: "left" },
  ],
  players: [
    { id: "a1", team: "A", label: "1", number: 1 },
    { id: "a2", team: "A", label: "2", number: 2 },
    { id: "b1", team: "B", label: "1", number: 1 },
  ],
  keyframes: [
    {
      t: 0,
      players: [
        { id: "a1", x: 10, y: 10 },
        { id: "a2", x: 12, y: 12 },
        { id: "b1", x: 20, y: 10 },
      ],
      ball: { x: 10, y: 10 },
      caption: "First",
      tag: "T1",
    },
    {
      t: 2,
      players: [
        { id: "a1", x: 16, y: 9 },
        { id: "a2", x: 14, y: 13 },
        { id: "b1", x: 18, y: 10 },
      ],
      ball: { x: 16, y: 9 },
      caption: "Second",
      tag: "T2",
    },
    {
      t: 4,
      players: [
        { id: "a1", x: 20, y: 8 },
        { id: "a2", x: 18, y: 14 },
        { id: "b1", x: 17, y: 11 },
      ],
      ball: { x: 20, y: 8 },
      caption: "Third",
      tag: "T3",
    },
  ],
};

describe("annotationsAt", () => {
  it("returns latest keyframe at or before t", () => {
    expect(annotationsAt(scenario, 0)?.caption).toBe("First");
    expect(annotationsAt(scenario, 1.9)?.caption).toBe("First");
    expect(annotationsAt(scenario, 2)?.caption).toBe("Second");
    expect(annotationsAt(scenario, 3.9)?.caption).toBe("Second");
    expect(annotationsAt(scenario, 4)?.caption).toBe("Third");
    expect(annotationsAt(scenario, 5)?.caption).toBe("Third");
  });
  it("returns undefined before the first keyframe", () => {
    expect(annotationsAt(scenario, -0.5)).toBeUndefined();
  });
});

describe("linkSegments", () => {
  it("builds segments from sampled positions", () => {
    const sample = sampleScenario(scenario, 1);
    const links = [{ from: "a1", to: "a2", style: "dashed" }] as Link[];
    const segs = linkSegments(sample.players, links);
    expect(segs).toHaveLength(1);
    const s = segs[0];
    expect(s.fromId).toBe("a1");
    expect(s.toId).toBe("a2");
    expect(s.style).toBe("dashed");
    const p1 = sample.players.find((p) => p.id === "a1")!;
    const p2 = sample.players.find((p) => p.id === "a2")!;
    expect(s.x1).toBeCloseTo(p1.x);
    expect(s.y1).toBeCloseTo(p1.y);
    expect(s.x2).toBeCloseTo(p2.x);
    expect(s.y2).toBeCloseTo(p2.y);
  });
  it("returns empty for undefined links", () => {
    const sample = sampleScenario(scenario, 1);
    expect(linkSegments(sample.players, undefined)).toEqual([]);
  });
});

describe("tilt conversion", () => {
  const pitch = { length: 40, width: 30 };
  for (const enabled of [false, true]) {
    it(`round-trips pitch points (tilt=${enabled})`, () => {
      const points = [
        { x: 0, y: 0 },
        { x: 20, y: 15 },
        { x: 40, y: 30 },
        { x: 10, y: 25 },
        { x: 30, y: 5 },
      ];
      for (const p of points) {
        const sp = tiltProject(p.x, p.y, pitch, { ...DEFAULT_TILT, enabled });
        const back = tiltUnproject(sp.sx, sp.sy, pitch, { ...DEFAULT_TILT, enabled });
        expect(back.x).toBeCloseTo(p.x, 6);
        expect(back.y).toBeCloseTo(p.y, 6);
      }
    });
  }
  it("tilt does not change screen x", () => {
    const flat = tiltProject(20, 5, pitch, { ...DEFAULT_TILT, enabled: false });
    const tilted = tiltProject(20, 5, pitch, { ...DEFAULT_TILT, enabled: true });
    expect(tilted.sx).toBeCloseTo(flat.sx, 6);
  });
});
