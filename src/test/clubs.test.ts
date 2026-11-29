import { describe, expect, it } from "vitest";
import {
  clubs,
  clubsById,
  getClubById,
  getClubsByLeague,
  getChampionsLeagueClubs,
  getUclOnlyClubs,
  getLeagueCounts,
  getUnverifiedClubs,
  SEASON_PAGE_COUNTS,
  CHAMPIONS_LEAGUE_CLUB_COUNT,
  generatedAt,
  LEAGUES,
  type LeagueName,
} from "@/data";

describe("clubs data", () => {
  it("loads 111 clubs (96 domestic + 15 UCL-only)", () => {
    expect(clubs.length).toBe(111);
  });

  it("every club has a unique id", () => {
    const ids = clubs.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every club has a name", () => {
    for (const c of clubs) {
      expect(typeof c.name).toBe("string");
      expect(c.name.length).toBeGreaterThan(0);
    }
  });

  it("every club has a league or is null (UCL-only)", () => {
    for (const c of clubs) {
      expect(c.league === null || LEAGUES.includes(c.league)).toBe(true);
    }
  });

  it("domestic league counts match season-page counts, not constants", () => {
    const counts = getLeagueCounts();
    for (const league of LEAGUES) {
      expect(counts[league]).toBe(SEASON_PAGE_COUNTS[league]);
    }
  });

  it("Champions League total is 36 league-phase clubs", () => {
    const ucl = getChampionsLeagueClubs();
    expect(ucl.length).toBe(CHAMPIONS_LEAGUE_CLUB_COUNT);
  });

  it("every UCL club has inChampionsLeague true", () => {
    const ucl = getChampionsLeagueClubs();
    expect(ucl.every((c) => c.inChampionsLeague)).toBe(true);
  });

  it("UCL-only clubs (league: null) are outside top five leagues", () => {
    const uclOnly = getUclOnlyClubs();
    expect(uclOnly.length).toBeGreaterThan(0);
    expect(uclOnly.every((c) => c.league === null)).toBe(true);
    expect(uclOnly.every((c) => c.inChampionsLeague)).toBe(true);
  });

  it("every club has inChampionsLeague as boolean", () => {
    for (const c of clubs) {
      expect(typeof c.inChampionsLeague).toBe("boolean");
    }
  });

  it("clubs with wikipediaUrl have a valid Wikipedia URL", () => {
    for (const c of clubs) {
      if (c.wikipediaUrl) {
        expect(c.wikipediaUrl).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\//);
      }
    }
  });

  it("getClubById returns the correct club", () => {
    const first = clubs[0];
    const found = getClubById(first.id);
    expect(found).toBeDefined();
    expect(found?.name).toBe(first.name);
    expect(getClubById("nonexistent")).toBeUndefined();
  });

  it("clubsById map has all clubs", () => {
    expect(clubsById.size).toBe(clubs.length);
    for (const c of clubs) {
      expect(clubsById.get(c.id)).toBe(c);
    }
  });

  it("getClubsByLeague returns only clubs from that league", () => {
    for (const league of LEAGUES) {
      const leagueClubs = getClubsByLeague(league);
      expect(leagueClubs.length).toBe(SEASON_PAGE_COUNTS[league]);
      expect(leagueClubs.every((c) => c.league === league)).toBe(true);
    }
  });

  it("reports unverified clubs without Wikidata data", () => {
    const unverified = getUnverifiedClubs();
    expect(unverified.length).toBeGreaterThan(0);
    for (const c of unverified) {
      expect(c.wikipediaUrl).toBeUndefined();
      expect(c.stadium).toBeUndefined();
      expect(c.founded).toBeUndefined();
    }
  });

  it("every club with wikipediaUrl has wikidataId (no constructed URLs)", () => {
    for (const c of clubs) {
      if (c.wikipediaUrl) {
        expect(c.wikidataId).toBeDefined();
        expect(c.wikipediaUrl).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\//);
      }
    }
  });

  it("generatedAt is set", () => {
    expect(typeof generatedAt).toBe("string");
    expect(generatedAt.length).toBeGreaterThan(0);
  });
});
