import { describe, expect, it } from "vitest";
import { clientToPitch } from "@/lib/geometry";
import { GOAL_VIEWBOX_MARGIN } from "@/lib/pitch/goals";

const M = GOAL_VIEWBOX_MARGIN;

function screenFor(
  rect: { left: number; top: number; width: number; height: number },
  vb: { x: number; y: number; width: number; height: number },
  vx: number,
  vy: number,
) {
  const sx = rect.width / vb.width;
  const sy = rect.height / vb.height;
  const scale = Math.min(sx, sy);
  const offX = (rect.width - vb.width * scale) / 2;
  const offY = (rect.height - vb.height * scale) / 2;
  return {
    x: offX + ((vx - vb.x) / vb.width) * vb.width * scale,
    y: offY + ((vy - vb.y) / vb.height) * vb.height * scale,
  };
}

describe("pitch viewBox margin", () => {
  const presets = [
    [40, 30],
    [60, 40],
    [52.5, 68],
    [105, 68],
  ] as [number, number][];

  it("maps the viewBox origin corner to pitch (0,0) and the centre to pitch centre for every preset", () => {
    const rect = { left: 0, top: 0, width: 400, height: 300 };
    for (const [length, width] of presets) {
      const vb = { x: -M, y: -M, width: length + 2 * M, height: width + 2 * M };
      const origin = screenFor(rect, vb, vb.x, vb.y);
      const mappedOrigin = clientToPitch(origin.x, origin.y, rect, vb, { length, width });
      expect(mappedOrigin.x).toBe(0);
      expect(mappedOrigin.y).toBe(0);

      const centre = screenFor(rect, vb, length / 2, width / 2);
      const mappedCentre = clientToPitch(centre.x, centre.y, rect, vb, { length, width });
      expect(mappedCentre.x).toBeCloseTo(length / 2, 1);
      expect(mappedCentre.y).toBeCloseTo(width / 2, 1);
    }
  });

  it("clamps pointer conversions to the pitch, never the margin, for every preset", () => {
    const rect = { left: 0, top: 0, width: 400, height: 300 };
    for (const [length, width] of presets) {
      const vb = { x: -M, y: -M, width: length + 2 * M, height: width + 2 * M };
      const corners = screenFor(rect, vb, -M, -M);
      const mapped = clientToPitch(corners.x, corners.y, rect, vb, { length, width });
      expect(mapped.x).toBeGreaterThanOrEqual(0);
      expect(mapped.x).toBeLessThanOrEqual(length);
      expect(mapped.y).toBeGreaterThanOrEqual(0);
      expect(mapped.y).toBeLessThanOrEqual(width);
    }
  });

  it("tilted view flips the stored y while top-down keeps it (100 % pitch)", () => {
    const rect = { left: 0, top: 0, width: 400, height: 300 };
    const vb = { x: -M, y: -M, width: 108, height: 108 };
    // target metres (30, 70) -> viewBox units account for the margin
    const vx = vb.x + (30 / 100) * vb.width;
    const vy = vb.y + (70 / 100) * vb.height;
    const p = screenFor(rect, vb, vx, vy);
    const topDown = clientToPitch(p.x, p.y, rect, vb, { length: 100, width: 100 });
    const tilted = { x: topDown.x, y: 100 - topDown.y };
    expect(topDown.x).toBeCloseTo(30, 1);
    expect(topDown.y).toBeCloseTo(70, 1);
    expect(tilted.y).toBeCloseTo(30, 1);
  });
});
