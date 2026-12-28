import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { z } from "zod";
import { ScenarioSchema } from "@/lib/scenario/schema";
import { activeSfx } from "@/lib/explainer";
import { exampleScenario } from "@/lib/scenario/example";
import { render, screen } from "@testing-library/react";
import { HeroReplay } from "@/components/hero/HeroReplay";

describe("sfx schema limits", () => {
  it("accepts sfx up to 12 characters", () => {
    const base = JSON.parse(JSON.stringify(exampleScenario));
    base.keyframes[0].sfx = "Press!";
    expect(() => ScenarioSchema.parse(base)).not.toThrow();
    base.keyframes[0].sfx = "A".repeat(12);
    expect(() => ScenarioSchema.parse(base)).not.toThrow();
  });

  it("rejects sfx longer than 12 characters", () => {
    const base = JSON.parse(JSON.stringify(exampleScenario));
    base.keyframes[0].sfx = "A".repeat(13);
    expect(() => ScenarioSchema.parse(base)).toThrow();
  });

  it("validateExplainerFields flags sfx over 12 chars", async () => {
    const { validateExplainerFields } = await import("@/lib/scenario/schema");
    const base = JSON.parse(JSON.stringify(exampleScenario));
    base.keyframes[0].sfx = "A".repeat(13);
    const errors = validateExplainerFields(base);
    expect(errors.some((e) => /sfx/i.test(e))).toBe(true);
  });
});

describe("activeSfx lookup", () => {
  it("returns the sfx of the keyframe in effect at time t", () => {
    expect(activeSfx(exampleScenario, 0)).toBe("Press!");
    expect(activeSfx(exampleScenario, 1.0)).toBe("Press!");
    expect(activeSfx(exampleScenario, 1.5)).toBe("Cut!");
    expect(activeSfx(exampleScenario, 3.0)).toBe("Trap!");
    expect(activeSfx(exampleScenario, 4.0)).toBe("Trap!");
  });

  it("returns undefined before the first keyframe or when none has sfx", () => {
    const scenario = JSON.parse(JSON.stringify(exampleScenario));
    scenario.keyframes.forEach((k: { sfx?: string }) => delete k.sfx);
    expect(activeSfx(scenario, 1.0)).toBeUndefined();
  });
});

describe("HeroReplay reduced motion", () => {
  function mockMatchMedia(matches: boolean) {
    return vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("reduce") ? matches : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  }

  beforeEach(() => vi.stubGlobal("matchMedia", mockMatchMedia(true)));
  afterEach(() => vi.unstubAllGlobals());

  it("does not render the sfx word under reduced motion", () => {
    render(<HeroReplay />);
    expect(screen.queryByText(/Press!|Cut!|Trap!/)).toBeNull();
  });
});
