import { describe, it, expect } from "vitest";
import { shouldPauseHero } from "@/lib/heroPause";

describe("shouldPauseHero (pure pause logic)", () => {
  it("does not pause when on screen and tab visible", () => {
    expect(shouldPauseHero({ offScreen: false, tabHidden: false })).toBe(false);
  });

  it("pauses when off screen", () => {
    expect(shouldPauseHero({ offScreen: true, tabHidden: false })).toBe(true);
  });

  it("pauses when tab hidden", () => {
    expect(shouldPauseHero({ offScreen: false, tabHidden: true })).toBe(true);
  });

  it("pauses when both off screen and tab hidden", () => {
    expect(shouldPauseHero({ offScreen: true, tabHidden: true })).toBe(true);
  });
});
