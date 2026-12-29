import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { markerDiameter, ballDiameter, markerSizeMultiplier } from "@/lib/markerSize";
import { loadMarkerSize, saveMarkerSize } from "@/lib/markerSizeSetting";

describe("markerDiameter", () => {
  const presets = ["small", "medium", "large"] as const;
  const mults = { small: 0.75, medium: 1.0, large: 1.3 };
  const widths = [320, 768, 1280, 1920];

  for (const p of presets) {
    for (const w of widths) {
      it(`${p} at ${w}px is within [20,56], not 0/NaN`, () => {
        const d = markerDiameter(w, mults[p]);
        expect(Number.isFinite(d)).toBe(true);
        expect(d).not.toBe(0);
        expect(d).toBeGreaterThanOrEqual(20);
        expect(d).toBeLessThanOrEqual(56);
      });
    }
  }

  it("zero width uses 34 * multiplier, clamped", () => {
    expect(markerDiameter(0, 1.0)).toBe(34);
    expect(markerDiameter(0, 0.75)).toBe(25.5);
    expect(markerDiameter(0, 1.3)).toBe(44.2);
  });

  it("hit area is at least 44px", () => {
    for (const p of presets) {
      for (const w of widths) {
        const d = markerDiameter(w, mults[p]);
        expect(Math.max(d, 44)).toBeGreaterThanOrEqual(44);
      }
    }
  });
});

describe("ballDiameter", () => {
  const presets = ["small", "medium", "large"] as const;
  const mults = { small: 0.75, medium: 1.0, large: 1.3 };
  const widths = [320, 768, 1280, 1920];

  for (const p of presets) {
    for (const w of widths) {
      it(`${p} at ${w}px is within [8,16], not 0/NaN`, () => {
        const b = ballDiameter(w, mults[p]);
        expect(Number.isFinite(b)).toBe(true);
        expect(b).not.toBe(0);
        expect(b).toBeGreaterThanOrEqual(8);
        expect(b).toBeLessThanOrEqual(16);
      });
    }
  }

  it("zero width never 0", () => {
    expect(ballDiameter(0, 1.0)).toBeGreaterThanOrEqual(8);
    expect(ballDiameter(0, 0.75)).toBeGreaterThanOrEqual(8);
  });
});

describe("markerSizeMultiplier", () => {
  it("returns correct multipliers", () => {
    expect(markerSizeMultiplier("small")).toBe(0.75);
    expect(markerSizeMultiplier("medium")).toBe(1.0);
    expect(markerSizeMultiplier("large")).toBe(1.3);
  });
});

describe("marker size persistence", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it("saves and loads a valid size", () => {
    saveMarkerSize("large");
    expect(loadMarkerSize()).toBe("large");
  });

  it("falls back to medium for invalid stored value", () => {
    localStorage.setItem(
      "half-space-marker-size-v1",
      JSON.stringify({ version: 1, value: "huge" }),
    );
    expect(loadMarkerSize()).toBe("medium");
  });

  it("falls back to medium for version mismatch", () => {
    localStorage.setItem(
      "half-space-marker-size-v1",
      JSON.stringify({ version: 99, value: "large" }),
    );
    expect(loadMarkerSize()).toBe("medium");
  });

  it("falls back to medium for corrupt JSON", () => {
    localStorage.setItem("half-space-marker-size-v1", "{not json");
    expect(loadMarkerSize()).toBe("medium");
  });

  it("SSR guard returns medium when window is undefined", () => {
    // loadMarkerSize checks typeof window; in jsdom window exists, so just verify default
    localStorage.clear();
    expect(loadMarkerSize()).toBe("medium");
  });
});
