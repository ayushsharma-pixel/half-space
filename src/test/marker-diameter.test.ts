import { describe, it, expect } from "vitest";
import { markerDiameter } from "@/lib/markerSize";

describe("markerDiameter", () => {
  it("clamps between 26 and 44 px across pitch widths 320 to 1920", () => {
    const cases: [number, number][] = [
      [320, 26],
      [433, 26],
      [500, 30],
      [734, 44],
      [1000, 44],
      [1920, 44],
    ];
    for (const [width, expected] of cases) {
      expect(markerDiameter(width)).toBe(expected);
    }
  });

  it("scales linearly between the clamps", () => {
    expect(markerDiameter(600)).toBe(36);
    expect(markerDiameter(400)).toBe(26);
  });
});
