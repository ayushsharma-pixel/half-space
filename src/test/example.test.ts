import { describe, it, expect } from "vitest";
import { exampleScenario } from "@/lib/scenario/example";
import { ScenarioSchema } from "@/lib/scenario/schema";

describe("example scenario", () => {
  it("validates", () => {
    expect(ScenarioSchema.parse(exampleScenario).version).toBe(2);
  });
});
