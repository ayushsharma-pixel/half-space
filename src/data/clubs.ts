export interface Club {
  id: string;
  name: string;
  country: string;
  league: string;
  inChampionsLeague: boolean;
  stadium: string | undefined;
  founded: number | undefined;
  wikidataId: string | undefined;
  wikipediaUrl: string;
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

export const LEAGUE_EXPECTED_COUNT: Record<LeagueName, number> = {
  "Premier League": 20,
  "La Liga": 20,
  "Serie A": 20,
  Bundesliga: 18,
  "Ligue 1": 18,
};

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

export function getLeagueCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const c of clubs) {
    counts[c.league] = (counts[c.league] || 0) + 1;
  }
  return counts;
}

export const generatedAt: string = clubsData.generatedAt;
export const dataSource: string = clubsData.source;
