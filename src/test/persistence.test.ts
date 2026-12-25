import { beforeEach, describe, expect, it } from "vitest";
import { exampleScenario } from "@/lib/scenario/example";
import {
  LEGACY_SCENARIO_KEY,
  SCENARIO_STORAGE_KEY,
  loadSavedScenario,
  saveScenario,
} from "@/lib/scenario/persistence";

describe("scenario persistence", () => {
  beforeEach(() => localStorage.clear());

  it("loads a versioned scenario", () => {
    saveScenario(exampleScenario);
    expect(JSON.parse(localStorage.getItem(SCENARIO_STORAGE_KEY)!)).toEqual({
      version: 2,
      scenario: exampleScenario,
    });
    expect(loadSavedScenario()).toEqual(exampleScenario);
  });

  it("returns null for corrupt data", () => {
    localStorage.setItem(SCENARIO_STORAGE_KEY, "{not json");
    expect(loadSavedScenario()).toBeNull();
  });

  it("returns null for a version mismatch", () => {
    localStorage.setItem(
      SCENARIO_STORAGE_KEY,
      JSON.stringify({ version: 3, scenario: exampleScenario }),
    );
    expect(loadSavedScenario()).toBeNull();
  });

  it("migrates the legacy bare v1 payload", () => {
    localStorage.setItem(LEGACY_SCENARIO_KEY, JSON.stringify(exampleScenario));
    expect(loadSavedScenario()).toEqual(exampleScenario);
    expect(JSON.parse(localStorage.getItem(SCENARIO_STORAGE_KEY)!)).toEqual({
      version: 2,
      scenario: exampleScenario,
    });
  });
});
