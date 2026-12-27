import { describe, expect, it } from "vitest";
import {
  goalWidth,
  GOAL_REFERENCE_PITCH_WIDTH,
  GOAL_STANDARD_WIDTH,
  MIN_GOAL_WIDTH,
} from "@/lib/pitch/goals";

describe("goalWidth", () => {
  it("returns the standard 7.32 m goal for pitches at least 44 m wide", () => {
    for (const w of [44, 48, 60, 68, 105]) {
      expect(goalWidth(w)).toBe(GOAL_STANDARD_WIDTH);
    }
  });

  it("scales proportionally below 44 m with a documented minimum", () => {
    expect(goalWidth(30)).toBeCloseTo((GOAL_STANDARD_WIDTH * 30) / GOAL_REFERENCE_PITCH_WIDTH, 4);
    expect(goalWidth(40)).toBeCloseTo((GOAL_STANDARD_WIDTH * 40) / GOAL_REFERENCE_PITCH_WIDTH, 4);
    expect(goalWidth(30)).toBeGreaterThan(MIN_GOAL_WIDTH);
  });

  it("never goes below the minimum", () => {
    expect(goalWidth(10)).toBe(MIN_GOAL_WIDTH);
    expect(goalWidth(12)).toBe(MIN_GOAL_WIDTH);
  });
});
