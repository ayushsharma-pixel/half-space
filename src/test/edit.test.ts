import { describe, it, expect } from "vitest";
import type { Scenario } from "@/lib/scenario/schema";
import { sampleScenario } from "@/lib/scenario/sample";
import {
  dragEntity,
  addKeyframe,
  duplicateKeyframe,
  deleteKeyframe,
  setKeyframeTime,
  setCaption,
  setTag,
  setHighlight,
  findKeyframeIndex,
  historyPush,
  historyUndo,
  historyRedo,
  canUndo,
  canRedo,
  createHistory,
  exportScenario,
  importScenario,
  DRAG_TOLERANCE,
} from "@/lib/scenario/edit";
import { validateScenario } from "@/lib/scenario/schema";

function mkScenario(): Scenario {
  return {
    version: 2,
    title: "edit test",
    pitch: { length: 40, width: 30 },
    teams: [
      { id: "A", name: "Team A", colour: "#E5432D", attacks: "right" },
      { id: "B", name: "Team B", colour: "#4DA3FF", attacks: "left" },
    ],
    players: [
      { id: "p1", team: "A", label: "1", number: 1, role: "FWD" },
      { id: "p2", team: "B", label: "2", number: 2, role: "DEF" },
    ],
    keyframes: [
      {
        t: 0,
        players: [
          { id: "p1", x: 10, y: 10 },
          { id: "p2", x: 20, y: 10 },
        ],
        ball: { x: 10, y: 10 },
      },
      {
        t: 1,
        players: [
          { id: "p1", x: 20, y: 10 },
          { id: "p2", x: 20, y: 10 },
        ],
        ball: { x: 20, y: 10 },
      },
      {
        t: 3,
        players: [
          { id: "p1", x: 30, y: 10 },
          { id: "p2", x: 20, y: 10 },
        ],
        ball: { x: 30, y: 10 },
      },
    ],
  };
}

const base = mkScenario();

describe("edit constants", () => {
  it("DRAG_TOLERANCE is 0.05", () => {
    expect(DRAG_TOLERANCE).toBe(0.05);
  });
});

describe("dragEntity", () => {
  it("updates existing keyframe when time matches within tolerance", () => {
    const kf0 = base.keyframes[0];
    const out = dragEntity(base, "p1", 25, 12, kf0.t);
    const updated = out.keyframes.find((k) => k.t === kf0.t)!;
    const p = updated.players.find((pl) => pl.id === "p1")!;
    expect(p.x).toBe(25);
    expect(p.y).toBe(12);
    const p2 = updated.players.find((pl) => pl.id === "p2")!;
    expect(p2.x).toBe(kf0.players.find((pl) => pl.id === "p2")!.x);
  });
  it("updates within tolerance", () => {
    const out = dragEntity(base, "p1", 7, 7, 0.03);
    const updated = out.keyframes.find((k) => Math.abs(k.t - 0) <= 0.05)!;
    expect(updated.players.find((pl) => pl.id === "p1")!.x).toBe(7);
  });
  it("inserts new keyframe when between keyframes", () => {
    const t = 2;
    expect(findKeyframeIndex(base.keyframes, t)).toBeUndefined();
    const out = dragEntity(base, "p1", 30, 15, t);
    const inserted = out.keyframes.find((k) => Math.abs(k.t - t) <= 1e-9);
    expect(inserted).toBeDefined();
    const p = inserted!.players.find((pl) => pl.id === "p1")!;
    expect(p.x).toBe(30);
    expect(p.y).toBe(15);
    expect(inserted!.players.length).toBe(base.players.length);
    expect(validateScenario(out)).toEqual([]);
  });
  it("clamps position inside pitch", () => {
    const kf0 = base.keyframes[0];
    const out = dragEntity(base, "p1", -100, 999, kf0.t);
    const p = out.keyframes.find((k) => k.t === kf0.t)!.players.find((pl) => pl.id === "p1")!;
    expect(p.x).toBe(0);
    expect(p.y).toBe(base.pitch.width);
  });
  it("drags the ball", () => {
    const kf0 = base.keyframes[0];
    const out = dragEntity(base, "ball", 5, 5, kf0.t);
    const b = out.keyframes.find((k) => k.t === kf0.t)!.ball;
    expect(b.x).toBe(5);
    expect(b.y).toBe(5);
  });
});

describe("addKeyframe", () => {
  it("adds a keyframe at a new time", () => {
    const t = 2.5;
    const out = addKeyframe(base, t);
    expect(out.keyframes.find((k) => k.t === t)).toBeDefined();
    expect(out.keyframes.length).toBe(base.keyframes.length + 1);
    expect(validateScenario(out)).toEqual([]);
  });
  it("does not duplicate an existing keyframe time", () => {
    const t = base.keyframes[1].t;
    const out = addKeyframe(base, t);
    expect(out.keyframes.length).toBe(base.keyframes.length);
  });
});

describe("duplicateKeyframe", () => {
  it("duplicates a keyframe at a nearby time", () => {
    const out = duplicateKeyframe(base, 1);
    expect(out.keyframes.length).toBe(base.keyframes.length + 1);
    expect(validateScenario(out)).toEqual([]);
  });
  it("keeps times strictly increasing", () => {
    const out = duplicateKeyframe(base, 0);
    const ts = out.keyframes.map((k) => k.t);
    for (let i = 1; i < ts.length; i++) expect(ts[i]).toBeGreaterThan(ts[i - 1]);
  });
  it("invalid index returns unchanged", () => {
    const out = duplicateKeyframe(base, 999);
    expect(out).toBe(base);
  });
});

describe("deleteKeyframe", () => {
  it("deletes a keyframe", () => {
    const out = deleteKeyframe(base, 1);
    expect(out.keyframes.length).toBe(base.keyframes.length - 1);
    expect(validateScenario(out)).toEqual([]);
  });
  it("keeps at least MIN_KEYFRAMES", () => {
    const two = {
      ...base,
      keyframes: base.keyframes.slice(0, 2),
    } as unknown as Scenario;
    const out = deleteKeyframe(two, 0);
    expect(out.keyframes.length).toBe(2);
    const out2 = deleteKeyframe(two, 1);
    expect(out2.keyframes.length).toBe(2);
  });
  it("invalid index returns unchanged", () => {
    const out = deleteKeyframe(base, 999);
    expect(out).toBe(base);
  });
});

describe("setKeyframeTime", () => {
  it("moves a keyframe within bounds", () => {
    const { scenario, error } = setKeyframeTime(base, 1, 2);
    expect(error).toBeNull();
    expect(scenario.keyframes[1].t).toBe(2);
    expect(validateScenario(scenario)).toEqual([]);
  });
  it("rejects time not after previous", () => {
    const { scenario, error } = setKeyframeTime(base, 1, 0);
    expect(error).toContain("previous");
    expect(scenario).toBe(base);
  });
  it("rejects time not before next", () => {
    const { scenario, error } = setKeyframeTime(base, 1, 4);
    expect(error).toContain("next");
    expect(scenario).toBe(base);
  });
  it("invalid index returns error", () => {
    const { scenario, error } = setKeyframeTime(base, 999, 1);
    expect(error).toContain("invalid");
    expect(scenario).toBe(base);
  });
});

describe("explainer fields", () => {
  it("setCaption applies and enforces limit", () => {
    const { scenario, error } = setCaption(base, 0, "hello");
    expect(error).toBeNull();
    expect(scenario.keyframes[0].caption).toBe("hello");
    const { error: e2 } = setCaption(base, 0, "x".repeat(81));
    expect(e2).toContain("80");
  });
  it("setTag applies and enforces limit", () => {
    const { scenario, error } = setTag(base, 0, "Step 1");
    expect(error).toBeNull();
    expect(scenario.keyframes[0].tag).toBe("Step 1");
    const { error: e2 } = setTag(base, 0, "x".repeat(31));
    expect(e2).toContain("30");
  });
  it("setHighlight applies", () => {
    const { scenario, error } = setHighlight(base, 0, "p2");
    expect(error).toBeNull();
    expect(scenario.keyframes[0].highlight).toBe("p2");
  });
});

describe("history", () => {
  it("undo/redo up to capacity", () => {
    let h = createHistory(base);
    const s1 = dragEntity(base, "p1", 1, 1, base.keyframes[0].t);
    h = historyPush(h, s1);
    const s2 = dragEntity(s1, "p2", 2, 2, base.keyframes[1].t);
    h = historyPush(h, s2);
    expect(canUndo(h)).toBe(true);
    const u1 = historyUndo(h)!;
    expect(u1.present).toBe(s1);
    expect(canRedo(u1.history)).toBe(true);
    const r1 = historyRedo(u1.history)!;
    expect(r1.present).toBe(s2);
    const u2 = historyUndo(r1.history)!;
    const u3 = historyUndo(u2.history)!;
    expect(u3.present).toBe(base);
    expect(canUndo(u3.history)).toBe(false);
  });
  it("undo/redo return null at boundaries", () => {
    const h = createHistory(base);
    expect(historyUndo(h)).toBeNull();
    expect(historyRedo(h)).toBeNull();
  });
});

describe("speed warnings after edits", () => {
  it("recomputes warnings when a keyframe is dragged", () => {
    const before = sampleScenario(base, 0.5).violations;
    expect(before.some((v) => v.startsWith("Player 1"))).toBe(true);
    const slowed = dragEntity(base, "p1", 12, 10, base.keyframes[0].t);
    const after = sampleScenario(slowed, 0.5).violations;
    expect(after.some((v) => v.startsWith("Player 1"))).toBe(false);
    const restored = dragEntity(slowed, "p1", 10, 10, base.keyframes[0].t);
    expect(sampleScenario(restored, 0.5).violations).toEqual(before);
  });
});
describe("export/import", () => {
  it("export/import round trip", () => {
    const json = exportScenario(base);
    const result = importScenario(json);
    expect(result.errors).toEqual([]);
    expect(result.scenario).toEqual(base);
  });
  it("import invalid JSON", () => {
    const result = importScenario("{not json");
    expect(result.scenario).toBeNull();
    expect(result.errors.length).toBeGreaterThan(0);
  });
  it("import shows first 5 errors with paths", () => {
    const result = importScenario(JSON.stringify({ ...base, version: 3, keyframes: [] }));
    expect(result.scenario).toBeNull();
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors.length).toBeLessThanOrEqual(5);
  });
  it("import enforces byte size", () => {
    const big = JSON.stringify({ ...base, title: "x".repeat(3000000) });
    const result = importScenario(big);
    expect(result.scenario).toBeNull();
    expect(result.errors.some((e) => e.toLowerCase().includes("too large"))).toBe(true);
  });
});
