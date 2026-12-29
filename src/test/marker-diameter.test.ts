import { describe, it, expect } from "vitest";
import { markerDiameter } from "@/lib/markerSize";

describe("markerDiameter", () => {
  it("clamps between 20 and 56 px", () => {
    const widths = [320, 768, 1280, 1920];
    for (const w of widths) {
      const d = markerDiameter(w);
      expect(d).toBeGreaterThanOrEqual(20);
      expect(d).toBeLessThanOrEqual(56);
      expect(Number.isFinite(d)).toBe(true);
      expect(d).not.toBe(0);
    }
  });

  it("zero width falls back to 34", () => {
    expect(markerDiameter(0)).toBe(34);
  });
});
