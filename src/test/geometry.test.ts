import { describe, it, expect } from "vitest";
import { clientToPitch, contrastColor } from "@/lib/geometry";

describe("clientToPitch", () => {
  it("normal viewBox", () => {
    const r = clientToPitch(
      100,
      75,
      { left: 0, top: 0, width: 200, height: 150 },
      { x: 0, y: 0, width: 100, height: 100 },
      { length: 40, width: 30 },
    );
    expect(r.x).toBeCloseTo(20);
    expect(r.y).toBeCloseTo(15);
  });

  it("cropped viewBox origin (20, 10)", () => {
    const r = clientToPitch(
      100,
      75,
      { left: 0, top: 0, width: 200, height: 150 },
      { x: 20, y: 10, width: 60, height: 80 },
      { length: 40, width: 30 },
    );
    // viewBox center is at (50, 50) in viewBox coords
    // client center (100, 75) maps to viewBox (50, 50)
    // relative to viewBox origin: (30, 40)
    // normalized: (30/60=0.5, 40/80=0.5)
    // pitch: (0.5*40=20, 0.5*30=15)
    expect(r.x).toBeCloseTo(20);
    expect(r.y).toBeCloseTo(15);
  });

  it("container with different aspect ratio (letterboxing)", () => {
    // viewBox 100x100 in 300x100 container (wider) -> horizontal letterboxing
    const r = clientToPitch(
      150,
      50,
      { left: 0, top: 0, width: 300, height: 100 },
      { x: 0, y: 0, width: 100, height: 100 },
      { length: 40, width: 30 },
    );
    // scale = min(300/100, 100/100) = 1
    // offX = (300 - 100*1)/2 = 100
    // offY = (100 - 100*1)/2 = 0
    // vx = 0 + ((150 - 0 - 100) / (100*1)) * 100 = 50
    // vy = 0 + ((50 - 0 - 0) / (100*1)) * 100 = 50
    // x = (50/100) * 40 = 20
    // y = (50/100) * 30 = 15
    expect(r.x).toBeCloseTo(20);
    expect(r.y).toBeCloseTo(15);
  });

  it("container taller than viewBox (vertical letterboxing)", () => {
    // viewBox 100x100 in 100x200 container (taller)
    const r = clientToPitch(
      50,
      100,
      { left: 0, top: 0, width: 100, height: 200 },
      { x: 0, y: 0, width: 100, height: 100 },
      { length: 40, width: 30 },
    );
    // scale = min(100/100, 200/100) = 1
    // offX = (100 - 100*1)/2 = 0
    // offY = (200 - 100*1)/2 = 50
    // vx = 0 + ((50 - 0 - 0) / (100*1)) * 100 = 50
    // vy = 0 + ((100 - 0 - 50) / (100*1)) * 100 = 50
    // x = (50/100) * 40 = 20
    // y = (50/100) * 30 = 15
    expect(r.x).toBeCloseTo(20);
    expect(r.y).toBeCloseTo(15);
  });

  for (const p of [
    { length: 40, width: 30 },
    { length: 60, width: 40 },
    { length: 52.5, width: 68 },
    { length: 105, width: 68 },
  ]) {
    it(`pitch ${p.length}x${p.width} clamps within bounds`, () => {
      const r = clientToPitch(
        -100,
        -100,
        { left: 0, top: 0, width: 100, height: 100 },
        { x: 0, y: 0, width: 100, height: 100 },
        p,
      );
      expect(r.x).toBe(0);
      expect(r.y).toBe(0);

      const r2 = clientToPitch(
        200,
        200,
        { left: 0, top: 0, width: 100, height: 100 },
        { x: 0, y: 0, width: 100, height: 100 },
        p,
      );
      expect(r2.x).toBe(p.length);
      expect(r2.y).toBe(p.width);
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
  it("red (#E5432D) -> light", () => {
    expect(contrastColor("#E5432D")).toBe("#fff");
  });
  it("blue (#4DA3FF) -> dark", () => {
    expect(contrastColor("#4DA3FF")).toBe("#000");
  });
});
