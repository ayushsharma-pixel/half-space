import { describe, it, expect } from "vitest";
import { clientToPitch, contrastColor } from "@/lib/geometry";

describe("clientToPitch", () => {
  it("normal viewBox", () => {
    const r = clientToPitch(
      50,
      50,
      { left: 0, top: 0, width: 100, height: 100 },
      { x: 0, y: 0, width: 100, height: 100 },
      { length: 40, width: 30 },
    );
    expect(r.x).toBeCloseTo(20);
    expect(r.y).toBeCloseTo(15);
  });
  it("cropped viewBox origin", () => {
    const r = clientToPitch(
      50,
      50,
      { left: 0, top: 0, width: 100, height: 100 },
      { x: 10, y: 10, width: 80, height: 80 },
      { length: 40, width: 30 },
    );
    expect(r.x).toBeGreaterThan(0);
  });
  for (const p of [
    { length: 40, width: 30 },
    { length: 60, width: 40 },
    { length: 52.5, width: 68 },
    { length: 105, width: 68 },
  ]) {
    it(`pitch ${p.length}x${p.width}`, () => {
      const r = clientToPitch(
        0,
        0,
        { left: 0, top: 0, width: 100, height: 100 },
        { x: 0, y: 0, width: 100, height: 100 },
        p,
      );
      expect(r.x).toBeGreaterThanOrEqual(0);
    });
  }
});

describe("contrastColor", () => {
  it("light bg -> dark", () => {
    expect(contrastColor("#FFFFFF")).toBe("#000");
  });
  it("dark bg -> light", () => {
    expect(contrastColor("#000000")).toBe("#fff");
  });
  it("blue -> light", () => {
    expect(contrastColor("#4DA3FF")).toBe("#000");
  });
});
