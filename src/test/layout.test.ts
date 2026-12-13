import { describe, it, expect } from "vitest";
import { generateLayout } from "@/lib/layout";

describe("generateLayout", () => {
  for (let n = 1; n <= 6; n++) {
    it(`places ${n} players inside pitch`, () => {
      const res = generateLayout(n, "right", { length: 40, width: 30 });
      expect(res.length).toBe(n);
      for (const p of res) {
        expect(p.x).toBeGreaterThan(0);
        expect(p.x).toBeLessThan(40);
        expect(p.y).toBeGreaterThan(0);
        expect(p.y).toBeLessThan(30);
      }
    });
  }
});
