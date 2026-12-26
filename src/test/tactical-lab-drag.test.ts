import { describe, it, expect } from "vitest";
import { clientToMarkerPosition } from "@/lib/geometry";

describe("Tactical Lab pointer to marker position", () => {
  it("maps the actual pitch viewBox centre to 50, 50", () => {
    const r = clientToMarkerPosition(
      370,
      555,
      { left: 0, top: 0, width: 740, height: 1110 },
      { x: -3, y: -3, width: 74, height: 111 },
    );
    expect(r.x).toBeCloseTo(50);
    expect(r.y).toBeCloseTo(50);
  });

  it("handles a non-zero viewBox origin", () => {
    const r = clientToMarkerPosition(
      100,
      75,
      { left: 0, top: 0, width: 200, height: 150 },
      { x: 20, y: 10, width: 60, height: 80 },
    );
    expect(r.x).toBeCloseTo(50);
    expect(r.y).toBeCloseTo(50);
  });

  it("handles a container with a different aspect ratio", () => {
    const r = clientToMarkerPosition(
      150,
      50,
      { left: 0, top: 0, width: 300, height: 100 },
      { x: 0, y: 0, width: 100, height: 100 },
    );
    expect(r.x).toBeCloseTo(50);
    expect(r.y).toBeCloseTo(50);
  });

  it("converts top-down pointer units to bottom-up stored percent", () => {
    const topLeft = clientToMarkerPosition(
      0,
      0,
      { left: 0, top: 0, width: 100, height: 100 },
      { x: 0, y: 0, width: 100, height: 100 },
    );
    expect(topLeft).toEqual({ x: 0, y: 100 });

    const bottomRight = clientToMarkerPosition(
      100,
      100,
      { left: 0, top: 0, width: 100, height: 100 },
      { x: 0, y: 0, width: 100, height: 100 },
    );
    expect(bottomRight).toEqual({ x: 100, y: 0 });
  });
});
