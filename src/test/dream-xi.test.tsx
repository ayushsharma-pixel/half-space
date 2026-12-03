import { describe, expect, it } from "vitest";
import {
  validateSquad,
  loadStoredSquad,
  compatiblePlayersForSlot,
  migrateSquadOnFormationChange,
  canPlayPosition,
  slotPosition,
  players,
  type PlayerPosition,
  type Squad,
} from "@/data";
import { formations } from "@/lib/football-data";

const slots433 = formations["4-3-3"];
const slots4231 = formations["4-2-3-1"];
const slots352 = formations["3-5-2"];

const squadValid: Squad = {
  gk: "p1",
  lb: "p13",
  lcb: "p6",
  rcb: "p7",
  rb: "p15",
  lcm: "p23",
  cdm: "p17",
  rcm: "p24",
  lw: "p32",
  st: "p38",
  rw: "p36",
};

const squadNoGK: Squad = {
  lb: "p13",
  lcb: "p6",
  rcb: "p7",
  rb: "p15",
  lcm: "p23",
  cdm: "p17",
  rcm: "p24",
  lw: "p32",
  st: "p38",
  rw: "p36",
};

const squadTwoGK: Squad = {
  ...squadValid,
  lb: "p2",
};

const squadDuplicate: Squad = {
  ...squadValid,
  lcb: "p1",
};

const squadWrongPosition: Squad = {
  ...squadValid,
  gk: "p6",
};

describe("squad rules", () => {
  it("validates a complete squad with one GK", () => {
    const result = validateSquad(squadValid, slots433);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("rejects a squad with no goalkeeper", () => {
    const result = validateSquad(squadNoGK, slots433);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("goalkeeper"))).toBe(true);
  });

  it("rejects a goalkeeper playing out of position", () => {
    const result = validateSquad(squadTwoGK, slots433);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("Wrong position"))).toBe(true);
  });

  it("rejects a squad with duplicate players", () => {
    const result = validateSquad(squadDuplicate, slots433);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("Duplicate"))).toBe(true);
  });

  it("rejects a wrong-position assignment", () => {
    const result = validateSquad(squadWrongPosition, slots433);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("Wrong position"))).toBe(true);
  });

  it("reports missing positions", () => {
    const result = validateSquad({}, slots433);
    expect(result.valid).toBe(false);
    expect(result.missing.length).toBeGreaterThan(0);
  });
});

describe("compatible players", () => {
  it("returns only GK players for GK slot", () => {
    const gkPlayers = compatiblePlayersForSlot("gk");
    expect(gkPlayers.length).toBeGreaterThan(0);
    expect(gkPlayers.every((p) => p.primaryPosition === "GK")).toBe(true);
  });

  it("returns CB-eligible players for CB slot", () => {
    const cbPlayers = compatiblePlayersForSlot("lcb");
    expect(cbPlayers.length).toBeGreaterThan(0);
    expect(cbPlayers.every((p) => canPlayPosition(p, "CB"))).toBe(true);
  });

  it("returns empty for unknown slot", () => {
    expect(compatiblePlayersForSlot("unknown" as string)).toEqual([]);
  });
});

describe("slot position mapping", () => {
  it("maps gk to GK", () => {
    expect(slotPosition("gk")).toBe("GK");
  });
  it("maps lcb to CB", () => {
    expect(slotPosition("lcb")).toBe("CB");
  });
  it("maps lwb to LB", () => {
    expect(slotPosition("lwb")).toBe("LB");
  });
});

describe("formation change migration", () => {
  it("keeps compatible players when changing formation", () => {
    const migrated = migrateSquadOnFormationChange(squadValid, slots433, slots4231);
    expect(migrated["gk"]).toBe("p1");
    expect(migrated["lcb"]).toBe("p6");
    expect(migrated["rcb"]).toBe("p7");
    expect(migrated["lb"]).toBe("p13");
    expect(migrated["rb"]).toBe("p15");
  });

  it("clears slots that have no equivalent in the new formation", () => {
    const migrated = migrateSquadOnFormationChange(squadValid, slots433, slots352);
    // 3-5-2 has no LW/RW slots
    expect(migrated["lw"]).toBeUndefined();
    expect(migrated["rw"]).toBeUndefined();
  });

  it("does not duplicate players after migration", () => {
    const migrated = migrateSquadOnFormationChange(squadValid, slots433, slots4231);
    const values = Object.values(migrated);
    expect(new Set(values).size).toBe(values.length);
  });
});

describe("localStorage guards", () => {
  it("returns null for stored squad when window is undefined", () => {
    expect(loadStoredSquad()).toBeNull();
  });
});

describe("player data", () => {
  it("loads 51 players", () => {
    expect(players.length).toBe(51);
  });

  it("every player has a source URL", () => {
    for (const p of players) {
      expect(p.sourceUrl).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\//);
    }
  });

  it("covers all positions", () => {
    const primaryPositions = new Set(players.map((p) => p.primaryPosition));
    expect(primaryPositions).toContain("GK");
    expect(primaryPositions).toContain("CB");
    expect(primaryPositions).toContain("LB");
    expect(primaryPositions).toContain("RB");
    expect(primaryPositions).toContain("CDM");
    expect(primaryPositions).toContain("CM");
    expect(primaryPositions).toContain("CAM");
    expect(primaryPositions).toContain("LW");
    expect(primaryPositions).toContain("RW");
    expect(primaryPositions).toContain("ST");
  });

  it("has at least 3 GK, 6 defenders, 6 midfielders, 6 forwards", () => {
    const gk = players.filter((p) => p.primaryPosition === "GK").length;
    const def = players.filter(
      (p) => p.primaryPosition === "CB" || p.primaryPosition === "LB" || p.primaryPosition === "RB",
    ).length;
    const mid = players.filter(
      (p) =>
        p.primaryPosition === "CDM" || p.primaryPosition === "CM" || p.primaryPosition === "CAM",
    ).length;
    const fwd = players.filter(
      (p) => p.primaryPosition === "LW" || p.primaryPosition === "RW" || p.primaryPosition === "ST",
    ).length;
    expect(gk).toBeGreaterThanOrEqual(3);
    expect(def).toBeGreaterThanOrEqual(6);
    expect(mid).toBeGreaterThanOrEqual(6);
    expect(fwd).toBeGreaterThanOrEqual(6);
  });

  it("has unique ids", () => {
    const ids = players.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has valid primary positions only", () => {
    const valid: PlayerPosition[] = [
      "GK",
      "CB",
      "LB",
      "RB",
      "CDM",
      "CM",
      "CAM",
      "LW",
      "RW",
      "ST",
      "LWB",
      "RWB",
    ];
    for (const p of players) {
      expect(valid).toContain(p.primaryPosition);
    }
  });

  it("has no duplicate players by name", () => {
    const names = players.map((p) => p.name);
    expect(new Set(names).size).toBe(names.length);
  });
});
