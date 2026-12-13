import { describe, expect, it } from "vitest";
import { formations, formationNames, type FormationName } from "@/lib/formations";
import { AI_COACH_LIMITS } from "@/lib/ai-coach.constants";
import { validateFormationSlots } from "@/lib/ai-coach.functions";

describe("formation changes", () => {
  it("has three formations defined", () => {
    expect(formationNames).toHaveLength(3);
    expect(formationNames).toEqual(["4-3-3", "4-2-3-1", "3-5-2"]);
  });

  it("each formation has exactly 11 slots", () => {
    for (const name of formationNames) {
      expect(formations[name]).toHaveLength(11);
    }
  });

  it("each slot has required properties", () => {
    for (const name of formationNames) {
      for (const slot of formations[name]) {
        expect(slot).toHaveProperty("id");
        expect(slot).toHaveProperty("label");
        expect(slot).toHaveProperty("position");
        expect(slot).toHaveProperty("x");
        expect(slot).toHaveProperty("y");
        expect(typeof slot.id).toBe("string");
        expect(typeof slot.label).toBe("string");
        expect(typeof slot.position).toBe("string");
        expect(typeof slot.x).toBe("number");
        expect(typeof slot.y).toBe("number");
      }
    }
  });

  it("slot IDs are unique within a formation", () => {
    for (const name of formationNames) {
      const ids = formations[name].map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("coordinates are within pitch bounds (3-97)", () => {
    for (const name of formationNames) {
      for (const slot of formations[name]) {
        expect(slot.x).toBeGreaterThanOrEqual(3);
        expect(slot.x).toBeLessThanOrEqual(97);
        expect(slot.y).toBeGreaterThanOrEqual(3);
        expect(slot.y).toBeLessThanOrEqual(97);
      }
    }
  });
});

describe("marker clamping to pitch bounds", () => {
  const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

  it("clamps x to 3-97 range", () => {
    expect(clamp(-10, 3, 97)).toBe(3);
    expect(clamp(0, 3, 97)).toBe(3);
    expect(clamp(3, 3, 97)).toBe(3);
    expect(clamp(50, 3, 97)).toBe(50);
    expect(clamp(97, 3, 97)).toBe(97);
    expect(clamp(100, 3, 97)).toBe(97);
    expect(clamp(150, 3, 97)).toBe(97);
  });

  it("clamps y to 3-97 range", () => {
    expect(clamp(-5, 3, 97)).toBe(3);
    expect(clamp(3, 3, 97)).toBe(3);
    expect(clamp(50, 3, 97)).toBe(50);
    expect(clamp(97, 3, 97)).toBe(97);
    expect(clamp(100, 3, 97)).toBe(97);
  });
});

describe("AI response validation", () => {
  const validAdvice = {
    formation: "4-3-3" as FormationName,
    headline: "Test formation",
    reasoning: "Test reasoning",
    positions: formations["4-3-3"].map((s) => ({
      id: s.id,
      x: s.x,
      y: s.y,
      instruction: "Test instruction",
    })),
  };

  it("validates a correct response with all slots exactly once", () => {
    const result = validateFormationSlots(validAdvice);
    expect(result.valid).toBe(true);
  });

  it("rejects response with missing slots", () => {
    const advice = {
      ...validAdvice,
      positions: validAdvice.positions.slice(0, 10), // missing one slot
    };
    const result = validateFormationSlots(advice);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("missing required slots");
  });

  it("rejects response with duplicate slot IDs", () => {
    const advice = {
      ...validAdvice,
      positions: [
        ...validAdvice.positions,
        { ...validAdvice.positions[0], instruction: "Duplicate" },
      ],
    };
    const result = validateFormationSlots(advice);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("duplicate slot IDs");
  });

  it("rejects response with extra unexpected slots", () => {
    const advice = {
      ...validAdvice,
      positions: [
        ...validAdvice.positions,
        { id: "extra-slot", x: 50, y: 50, instruction: "Extra" },
      ],
    };
    const result = validateFormationSlots(advice);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("unexpected slots");
  });

  it("works for all three formations", () => {
    for (const name of formationNames) {
      const advice = {
        formation: name,
        headline: "Test",
        reasoning: "Test",
        positions: formations[name].map((s) => ({
          id: s.id,
          x: s.x,
          y: s.y,
          instruction: "Test",
        })),
      };
      const result = validateFormationSlots(advice);
      expect(result.valid).toBe(true);
    }
  });
});

describe("AI coach shared constants", () => {
  it("exports correct limits", () => {
    expect(AI_COACH_LIMITS.STRENGTHS_MIN).toBe(10);
    expect(AI_COACH_LIMITS.STRENGTHS_MAX).toBe(500);
    expect(AI_COACH_LIMITS.GOALS_MIN).toBe(5);
    expect(AI_COACH_LIMITS.GOALS_MAX).toBe(300);
  });
});
