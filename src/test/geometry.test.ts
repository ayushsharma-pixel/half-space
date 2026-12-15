import { describe, it, expect } from "vitest";
import { clientToPitch, contrastColor, contrastRatio, relativeLuminance } from "@/lib/geometry";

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
  it("red (#E5432D) -> dark text passes 4.5:1", () => {
    expect(contrastColor("#E5432D")).toBe("#000");
  });
  it("blue (#4DA3FF) -> dark", () => {
    expect(contrastColor("#4DA3FF")).toBe("#000");
  });
});

describe("contrastRatio", () => {
  it("identical colours -> 1:1", () => {
    expect(contrastRatio("#E5432D", "#E5432D")).toBeCloseTo(1);
  });
  it("white vs black -> 21:1", () => {
    expect(contrastRatio("#FFFFFF", "#000000")).toBeCloseTo(21);
  });
  it("dark text on team A red -> 4.85:1 (>= 4.5)", () => {
    expect(contrastRatio("#E5432D", "#0A0B0C")).toBeCloseTo(4.85, 1);
  });
  it("light text on team A red -> 3.54:1 (< 4.5)", () => {
    expect(contrastRatio("#E5432D", "#F2EFE8")).toBeCloseTo(3.54, 1);
  });
  it("white text on team A red -> 4.06:1 (< 4.5)", () => {
    expect(contrastRatio("#E5432D", "#FFFFFF")).toBeCloseTo(4.06, 1);
  });
  it("dark text on team B blue -> 7.50:1 (>= 4.5)", () => {
    expect(contrastRatio("#4DA3FF", "#0A0B0C")).toBeCloseTo(7.5, 1);
  });
  it("light text on team B blue -> 2.29:1 (< 4.5)", () => {
    expect(contrastRatio("#4DA3FF", "#F2EFE8")).toBeCloseTo(2.29, 1);
  });
  it("white text on team B blue -> 2.63:1 (< 4.5)", () => {
    expect(contrastRatio("#4DA3FF", "#FFFFFF")).toBeCloseTo(2.63, 1);
  });
});

describe("relativeLuminance", () => {
  it("white -> 1", () => {
    expect(relativeLuminance("#FFFFFF")).toBeCloseTo(1);
  });
  it("black -> 0", () => {
    expect(relativeLuminance("#000000")).toBeCloseTo(0);
  });
});
