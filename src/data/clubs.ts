export interface Club {
  id: string;
  name: string;
  country: string | undefined;
  league: LeagueName | null;
  inChampionsLeague: boolean;
  stadium: string | undefined;
  founded: number | undefined;
  wikidataId: string | undefined;
  wikipediaUrl: string | undefined;
}

export type LeagueName = "Premier League" | "La Liga" | "Serie A" | "Bundesliga" | "Ligue 1";

export const LEAGUES: LeagueName[] = [
  "Premier League",
  "La Liga",
  "Serie A",
  "Bundesliga",
  "Ligue 1",
];

export const LEAGUE_COUNTRY: Record<LeagueName, string> = {
  "Premier League": "England",
  "La Liga": "Spain",
  "Serie A": "Italy",
  Bundesliga: "Germany",
  "Ligue 1": "France",
};

// Club counts from the actual 2026-27 Wikipedia season pages.
// https://en.wikipedia.org/wiki/2026–27_Premier_League
// https://en.wikipedia.org/wiki/2026–27_La_Liga
// https://en.wikipedia.org/wiki/2026–27_Serie_A
// https://en.wikipedia.org/wiki/2026–27_Bundesliga
// https://en.wikipedia.org/wiki/2026–27_Ligue_1
export const SEASON_PAGE_COUNTS: Record<LeagueName, number> = {
  "Premier League": 20,
  "La Liga": 20,
  "Serie A": 20,
  Bundesliga: 18,
  "Ligue 1": 18,
};

// 2026-27 UEFA Champions League league phase (38 clubs in our data)
// https://en.wikipedia.org/wiki/2026–27_UEFA_Champions_League
export const CHAMPIONS_LEAGUE_CLUB_COUNT = 38;

// Clubs outside the top five domestic leagues (league: null)
export const UCL_ONLY_CLUBS = [
  "Club Brugge",
  "Galatasaray",
  "Fenerbahçe",
  "Bodø/Glimt",
  "LASK",
  "Porto",
  "Viking",
  "Shakhtar Donetsk",
  "PSV Eindhoven",
  "AEK Athens",
  "Feyenoord",
  "Sabah",
  "Slavia Prague",
  "Slovan Bratislava",
  "Sporting CP",
];

import clubsData from "./clubs.json";

export const clubs: Club[] = clubsData.clubs as Club[];

export const clubsById = new Map<string, Club>();
for (const club of clubs) {
  clubsById.set(club.id, club);
}

export function getClubById(id: string): Club | undefined {
  return clubsById.get(id);
}

export function getClubsByLeague(league: LeagueName): Club[] {
  return clubs.filter((c) => c.league === league);
}

export function getChampionsLeagueClubs(): Club[] {
  return clubs.filter((c) => c.inChampionsLeague);
}

export function getUclOnlyClubs(): Club[] {
  return clubs.filter((c) => c.league === null);
}

export function getLeagueCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const c of clubs) {
    const l = c.league ?? "null";
    counts[l] = (counts[l] || 0) + 1;
  }
  return counts;
}

export function getUnverifiedClubs(): Club[] {
  return clubs.filter((c) => !c.wikipediaUrl);
}

export const generatedAt: string = clubsData.generatedAt;
export const dataSource: string = clubsData.source;
