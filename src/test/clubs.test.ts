import { describe, expect, it } from "vitest";
import {
  clubs,
  clubsById,
  getClubById,
  getClubsByLeague,
  getChampionsLeagueClubs,
  getLeagueCounts,
  LEAGUES,
  LEAGUE_COUNTRY,
  LEAGUE_EXPECTED_COUNT,
  type LeagueName,
} from "@/data";

describe("clubs data", () => {
  it("loads 96 clubs", () => {
    expect(clubs.length).toBe(96);
  });

  it("every club has a unique id", () => {
    const ids = clubs.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every club has a wikipediaUrl", () => {
    for (const c of clubs) {
      expect(c.wikipediaUrl).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\//);
    }
  });

  it("every club has a league", () => {
    for (const c of clubs) {
      expect(LEAGUES).toContain(c.league);
    }
  });

  it("every club has a country", () => {
    for (const c of clubs) {
      expect(typeof c.country).toBe("string");
      expect(c.country.length).toBeGreaterThan(0);
    }
  });

  it("league counts match expected (20/20/20/18/18)", () => {
    const counts = getLeagueCounts();
    for (const league of LEAGUES) {
      expect(counts[league]).toBe(LEAGUE_EXPECTED_COUNT[league]);
    }
  });

  it("getClubsByLeague returns only clubs from that league", () => {
    for (const league of LEAGUES) {
      const leagueClubs = getClubsByLeague(league);
      expect(leagueClubs.length).toBe(LEAGUE_EXPECTED_COUNT[league]);
      expect(leagueClubs.every((c) => c.league === league)).toBe(true);
    }
  });

  it("getClubById returns the correct club", () => {
    const arsenal = getClubById(clubs[0].id);
    expect(arsenal).toBeDefined();
    expect(arsenal?.name).toBe(clubs[0].name);
    expect(getClubById("nonexistent")).toBeUndefined();
  });

  it("clubsById map has all clubs", () => {
    expect(clubsById.size).toBe(clubs.length);
    for (const c of clubs) {
      expect(clubsById.get(c.id)).toBe(c);
    }
  });

  it("Champions League flag is boolean", () => {
    for (const c of clubs) {
      expect(typeof c.inChampionsLeague).toBe("boolean");
    }
  });

  it("getChampionsLeagueClubs returns clubs with flag true", () => {
    const ucl = getChampionsLeagueClubs();
    expect(ucl.every((c) => c.inChampionsLeague)).toBe(true);
    expect(ucl.length).toBeGreaterThan(0);
  });
});
