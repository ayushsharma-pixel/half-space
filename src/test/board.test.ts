import { describe, it, expect } from "vitest";
import { keyframeIndexAt, violationScrubPosition, markerSizeScreenPx } from "@/lib/board";

describe("Board pure logic", () => {
  const kfs = [{ t: 0 }, { t: 1 }, { t: 3 }, { t: 5 }];
  describe("time-to-keyframe lookup", () => {
    it("before first -> 0", () => {
      expect(keyframeIndexAt(kfs, -1)).toBe(0);
    });
    it("at keyframe -> that index", () => {
      expect(keyframeIndexAt(kfs, 3)).toBe(2);
    });
    it("between keyframes -> previous index", () => {
      expect(keyframeIndexAt(kfs, 2)).toBe(1);
    });
    it("after last -> last index", () => {
      expect(keyframeIndexAt(kfs, 10)).toBe(3);
    });
    it("empty -> -1", () => {
      expect(keyframeIndexAt([], 1)).toBe(-1);
    });
  });
  describe("violation to scrub-bar position", () => {
    it("parses between X and Y s", () => {
      const v = "Player 9 (FWD) averages 10.5 m/s between 0.0 and 1.0 s (limit 10.0)";
      expect(violationScrubPosition(v, 10)).toBeCloseTo(0.05);
    });
    it("null for unparseable", () => {
      expect(violationScrubPosition("no times here", 10)).toBeNull();
    });
    it("clamps to [0,1]", () => {
      const v = "between 9 and 10 s";
      expect(violationScrubPosition(v, 5)).toBe(1);
    });
  });
  describe("marker scaling in screen pixels", () => {
    it("enforces 44 px minimum", () => {
      expect(markerSizeScreenPx(2, 10)).toBe(44);
    });
    it("scales when above minimum", () => {
      expect(markerSizeScreenPx(5, 10)).toBe(50);
    });
    it("zero size -> 44", () => {
      expect(markerSizeScreenPx(0, 20)).toBe(44);
    });
  });
});
