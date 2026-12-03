// Builds src/data/clubs.json from Wikidata only.
// Club rosters taken from actual 2026-27 Wikipedia season pages.
// No constructed Wikipedia URLs - only Wikidata sitelinks.
// Unverified clubs (Wikidata match failed or not found) have
// wikipediaUrl/stadium/founded omitted and are listed separately.

import { writeFileSync } from "fs";

const UA = "Half-Space/1.0 (https://half-space.example; dev@example.com; contact@example.com)";

// Rosters from actual 2026-27 Wikipedia season pages:
// https://en.wikipedia.org/wiki/2026–27_Premier_League
const PREMIER_LEAGUE = [
  "Arsenal",
  "Aston Villa",
  "Bournemouth",
  "Brentford",
  "Brighton & Hove Albion",
  "Chelsea",
  "Coventry City",
  "Crystal Palace",
  "Everton",
  "Fulham",
  "Hull City",
  "Ipswich Town",
  "Leeds United",
  "Liverpool",
  "Manchester City",
  "Manchester United",
  "Newcastle United",
  "Nottingham Forest",
  "Sunderland",
  "Tottenham Hotspur",
];

// https://en.wikipedia.org/wiki/2026–27_La_Liga
const LA_LIGA = [
  "Alavés",
  "Athletic Bilbao",
  "Atlético Madrid",
  "Barcelona",
  "Celta Vigo",
  "Deportivo A Coruña",
  "Elche",
  "Espanyol",
  "Getafe",
  "Levante",
  "Málaga",
  "Osasuna",
  "Racing Santander",
  "Rayo Vallecano",
  "Real Betis",
  "Real Madrid",
  "Real Sociedad",
  "Sevilla",
  "Valencia",
  "Villarreal",
];

// https://en.wikipedia.org/wiki/2026–27_Serie_A
const SERIE_A = [
  "Atalanta",
  "Bologna",
  "Cagliari",
  "Como",
  "Fiorentina",
  "Frosinone",
  "Genoa",
  "Inter Milan",
  "Juventus",
  "Lazio",
  "Lecce",
  "AC Milan",
  "Monza",
  "Napoli",
  "Parma",
  "Roma",
  "Sassuolo",
  "Torino",
  "Udinese",
  "Venezia",
];

// https://en.wikipedia.org/wiki/2026–27_Bundesliga
const BUNDESLIGA = [
  "FC Augsburg",
  "Union Berlin",
  "Werder Bremen",
  "Borussia Dortmund",
  "SV Elversberg",
  "Eintracht Frankfurt",
  "SC Freiburg",
  "Hamburger SV",
  "TSG Hoffenheim",
  "1. FC Köln",
  "RB Leipzig",
  "Bayer Leverkusen",
  "Mainz 05",
  "Bayern Munich",
  "Borussia Mönchengladbach",
  "SC Paderborn",
  "Schalke 04",
  "VfB Stuttgart",
];

// https://en.wikipedia.org/wiki/2026–27_Ligue_1
const LIGUE_1 = [
  "Angers",
  "Auxerre",
  "Brest",
  "Le Havre",
  "Le Mans",
  "Lens",
  "Lille",
  "Lorient",
  "Lyon",
  "Marseille",
  "Monaco",
  "Nice",
  "Paris FC",
  "Paris Saint-Germain",
  "Rennes",
  "Strasbourg",
  "Toulouse",
  "Troyes",
];

// https://en.wikipedia.org/wiki/2026–27_UEFA_Champions_League (league phase)
// Clubs outside the top five domestic leagues (league: null)
const UCL_NULL_CLUBS = [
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

// UCL clubs that are also in the top five domestic leagues
const UCL_TOP5_CLUBS = new Set([
  "Arsenal",
  "Aston Villa",
  "Liverpool",
  "Manchester City",
  "Manchester United",
  "Atlético Madrid",
  "Barcelona",
  "Real Betis",
  "Real Madrid",
  "Villarreal",
  "Como",
  "Inter Milan",
  "Napoli",
  "Roma",
  "Bayern Munich",
  "Borussia Dortmund",
  "RB Leipzig",
  "VfB Stuttgart",
  "Lens",
  "Lille",
  "Paris Saint-Germain",
]);

const LEAGUE_COUNTRY_QIDS: Record<string, string[]> = {
  "Premier League": ["Q21", "Q145"], // England or United Kingdom
  "La Liga": ["Q29"],
  "Serie A": ["Q38"],
  Bundesliga: ["Q183"],
  "Ligue 1": ["Q142"],
};

const LEAGUE_COUNTRY_NAME: Record<string, string> = {
  "Premier League": "England",
  "La Liga": "Spain",
  "Serie A": "Italy",
  Bundesliga: "Germany",
  "Ligue 1": "France",
};

// Valid P31 (instance of) values for an association football club
const FOOTBALL_CLUB_QIDS = new Set(["Q476028", "Q103229495"]); // association football club, men's association football team

async function fetchJson(url: string, retries = 5): Promise<unknown> {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (res.ok) return res.json();
      if (res.status === 429) {
        await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
        continue;
      }
      throw new Error(`HTTP ${res.status} for ${url}`);
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
    }
  }
  throw new Error("Max retries exceeded");
}

// Search Wikidata for football clubs matching the name.
// Returns candidate QIDs whose description includes "football club".
async function searchClub(name: string): Promise<string[] | null> {
  const url = `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(name)}&language=en&format=json&type=item&limit=10`;
  try {
    const data = (await fetchJson(url)) as {
      search?: Array<{ id: string; description?: string }>;
    };
    const results = data.search ?? [];
    const qIds: string[] = [];
    for (const result of results) {
      const desc = (result.description ?? "").toLowerCase();
      if (!desc.includes("football club")) continue;
      qIds.push(result.id);
    }
    return qIds.length > 0 ? qIds : null;
  } catch (err) {
    console.warn(`Search failed for "${name}":`, err);
  }
  return null;
}

// Try alternative search terms when the primary search fails verification
async function searchClubFallbacks(name: string): Promise<string[] | null> {
  const fallbacks = [`${name} F.C.`, `${name} FC`, `${name} football club`];
  for (const fb of fallbacks) {
    const result = await searchClub(fb);
    if (result) return result;
    await new Promise((r) => setTimeout(r, 80));
  }
  return null;
}

// Wikidata entity response types
interface WikidataEntity {
  claims?: Record<string, WikidataClaim[]>;
  labels?: Record<string, { value?: string }>;
  sitelinks?: Record<string, { title?: string }>;
}

interface WikidataClaim {
  mainsnak?: {
    datavalue?: {
      value: { id?: string; time?: string } | string;
    };
  };
}

interface WikidataResponse {
  entities?: Record<string, WikidataEntity>;
}

// Batch fetch entity details for multiple QIDs
async function fetchEntities(qIds: string[]): Promise<Record<string, unknown>> {
  const result: Record<string, unknown> = {};
  for (let i = 0; i < qIds.length; i += 50) {
    const batch = qIds.slice(i, i + 50);
    const ids = batch.join("|");
    const url = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${ids}&props=claims|labels|sitelinks&format=json&origin=*`;
    try {
      const data = (await fetchJson(url)) as WikidataResponse;
      const entities = data.entities ?? {};
      for (const [qId, ent] of Object.entries(entities)) {
        const e = ent as WikidataEntity;
        const claims = e.claims ?? {};

        const getClaim = (prop: string): { id?: string; time?: string } | string | undefined => {
          const arr = claims[prop] as WikidataClaim[] | undefined;
          return arr?.[0]?.mainsnak?.datavalue?.value;
        };

        const foundedRaw = getClaim("P571") as { time?: string } | undefined;
        const foundedYear = foundedRaw?.time
          ? parseInt(foundedRaw.time.replace(/^\+?(\d{4})-.*/, "$1"), 10)
          : undefined;

        const stadiumId = (getClaim("P115") as { id?: string } | undefined)?.id;
        const countryId = (getClaim("P17") as { id?: string } | undefined)?.id;

        // Check P31 is a football club class
        const instanceOf = claims.P31 ?? [];
        const isFootballClub = instanceOf.some((c) =>
          FOOTBALL_CLUB_QIDS.has((c.mainsnak?.datavalue?.value as { id?: string })?.id ?? ""),
        );

        result[qId] = {
          _isFootballClub: isFootballClub,
          label: (e.labels as Record<string, { value?: string }> | undefined)?.en?.value ?? "",
          founded: foundedYear,
          stadiumId,
          countryId,
          wikipediaTitle: (e.sitelinks as Record<string, { title?: string }> | undefined)?.enwiki
            ?.title,
        };
      }
    } catch (err) {
      console.warn(`Batch entity fetch failed for ${batch[0]}:`, err);
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  return result;
}

async function resolveNames(ids: string[]): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  const unique = [...new Set(ids)].filter(Boolean);
  for (let i = 0; i < unique.length; i += 50) {
    const batch = unique.slice(i, i + 50);
    const idsStr = batch.join("|");
    const url = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${idsStr}&props=labels&format=json&origin=*`;
    try {
      const data = (await fetchJson(url)) as { entities?: Record<string, unknown> };
      const entities = data.entities ?? {};
      for (const [id, ent] of Object.entries(entities)) {
        result[id] =
          (
            (ent as Record<string, unknown>).labels as
              Record<string, { value?: string }> | undefined
          )?.en?.value ?? id;
      }
    } catch (err) {
      console.warn(`Name resolution failed for ${batch[0]}:`, err);
      for (const id of batch) result[id] = id;
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  return result;
}

async function main() {
  const leagueOrder = ["Premier League", "La Liga", "Serie A", "Bundesliga", "Ligue 1"];
  const leagueClubs: Record<string, string[]> = {
    "Premier League": PREMIER_LEAGUE,
    "La Liga": LA_LIGA,
    "Serie A": SERIE_A,
    Bundesliga: BUNDESLIGA,
    "Ligue 1": LIGUE_1,
  };

  // Track corrections and unverified clubs
  const corrections: string[] = [];
  const unverified: string[] = [];

  // Step 1: Search Wikidata for domestic club QIDs (candidates only)
  console.log("Step 1: Searching Wikidata for domestic club QIDs...");
  const clubCandidates: Record<string, string[]> = {};
  let foundCount = 0;
  let notFoundCount = 0;

  for (const league of leagueOrder) {
    for (const clubName of leagueClubs[league]) {
      const norm = clubName
        .toLowerCase()
        .replace(/[^\w\s]/g, "")
        .replace(/\s+/g, " ")
        .trim();
      let qIds = await searchClub(clubName);
      if (!qIds) {
        // Try fallback search terms
        const fb = await searchClubFallbacks(clubName);
        if (fb) {
          qIds = fb;
          corrections.push(
            `${clubName}: initial search returned no football-club candidates; fallback "${fb[0]}" returned candidates`,
          );
        } else {
          notFoundCount++;
          unverified.push(clubName);
          process.stdout.write(".");
          await new Promise((r) => setTimeout(r, 80));
          continue;
        }
      }
      clubCandidates[norm] = qIds;
      foundCount++;
      process.stdout.write(".");
      await new Promise((r) => setTimeout(r, 80));
    }
  }
  console.log(`\nDomestic clubs - Found candidates: ${foundCount}, Not found: ${notFoundCount}`);

  // Step 2: Search Wikidata for UCL null clubs (candidates only)
  console.log("Step 2: Searching Wikidata for UCL null clubs...");
  const uclCandidates: Record<string, string[]> = {};
  let uclFound = 0;
  let uclNotFound = 0;

  for (const clubName of UCL_NULL_CLUBS) {
    const norm = clubName
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    let qIds = await searchClub(clubName);
    if (!qIds) {
      const fb = await searchClubFallbacks(clubName);
      if (fb) {
        qIds = fb;
        corrections.push(
          `${clubName}: initial search returned no football-club candidates; fallback "${fb[0]}" returned candidates`,
        );
      } else {
        uclNotFound++;
        unverified.push(clubName);
        process.stdout.write(".");
        await new Promise((r) => setTimeout(r, 80));
        continue;
      }
    }
    uclCandidates[norm] = qIds;
    uclFound++;
    process.stdout.write(".");
    await new Promise((r) => setTimeout(r, 80));
  }
  console.log(`\nUCL null clubs - Found candidates: ${uclFound}, Not found: ${uclNotFound}`);

  // Step 3: Batch fetch entity details and verify football club + country
  console.log("Step 3: Fetching entity details and verifying...");
  const allCandidateQIds = [
    ...Object.values(clubCandidates).flat(),
    ...Object.values(uclCandidates).flat(),
  ];
  const entities = await fetchEntities(allCandidateQIds);

  const verifiedDomestic: Record<string, string> = {};
  const verifiedUcl: Record<string, string> = {};
  const rejected: string[] = [];

  for (const [norm, qIds] of Object.entries(clubCandidates)) {
    let league = "";
    for (const l of leagueOrder) {
      if (
        leagueClubs[l].some(
          (c) =>
            c
              .toLowerCase()
              .replace(/[^\w\s]/g, "")
              .replace(/\s+/g, " ")
              .trim() === norm,
        )
      ) {
        league = l;
        break;
      }
    }
    const acceptable = LEAGUE_COUNTRY_QIDS[league]!;
    let matched = false;
    for (const qId of qIds) {
      const ent = entities[qId] as Record<string, unknown>;
      if (!ent?._isFootballClub) continue;
      const countryId = ent.countryId as string | undefined;
      if (!countryId || !acceptable.includes(countryId)) continue;
      verifiedDomestic[norm] = qId;
      matched = true;
      break;
    }
    if (!matched) {
      rejected.push(
        `${clubNameFromNorm(norm, leagueClubs[league])} — no candidate verified as association football club in ${LEAGUE_COUNTRY_NAME[league]}`,
      );
      unverified.push(clubNameFromNorm(norm, leagueClubs[league]));
    }
  }

  for (const [norm, qIds] of Object.entries(uclCandidates)) {
    let matched = false;
    for (const qId of qIds) {
      const ent = entities[qId] as Record<string, unknown>;
      if (!ent?._isFootballClub) continue;
      verifiedUcl[norm] = qId;
      matched = true;
      break;
    }
    if (!matched) {
      rejected.push(
        `${clubNameFromNorm(norm, UCL_NULL_CLUBS)} — no candidate verified as association football club`,
      );
      unverified.push(clubNameFromNorm(norm, UCL_NULL_CLUBS));
    }
  }

  console.log(`Verified domestic: ${Object.keys(verifiedDomestic).length}`);
  console.log(`Verified UCL null: ${Object.keys(verifiedUcl).length}`);
  if (rejected.length > 0) {
    console.log("Rejected (no verified football club match):");
    for (const r of rejected) console.log("  -", r);
  }
  if (corrections.length > 0) {
    console.log("Corrections (fallback searches used):");
    for (const c of corrections) console.log("  -", c);
  }

  // Step 4: Resolve stadium and country names
  const stadiumIds = new Set<string>();
  const countryIds = new Set<string>();
  for (const qId of Object.values(verifiedDomestic)) {
    const ent = entities[qId] as Record<string, unknown>;
    const stadiumId = ent.stadiumId as string | undefined;
    const countryId = ent.countryId as string | undefined;
    if (stadiumId) stadiumIds.add(stadiumId);
    if (countryId) countryIds.add(countryId);
  }
  for (const qId of Object.values(verifiedUcl)) {
    const ent = entities[qId] as Record<string, unknown>;
    const stadiumId = ent.stadiumId as string | undefined;
    const countryId = ent.countryId as string | undefined;
    if (stadiumId) stadiumIds.add(stadiumId);
    if (countryId) countryIds.add(countryId);
  }
  console.log(`Step 4: Resolving ${stadiumIds.size} stadiums and ${countryIds.size} countries...`);
  const stadiumNames = await resolveNames(Array.from(stadiumIds));
  const countryNames = await resolveNames(Array.from(countryIds));

  // Step 5: Build club records
  console.log("Step 5: Building club records...");
  const clubs: Record<string, unknown>[] = [];
  const seen = new Set<string>();

  for (const league of leagueOrder) {
    const countryName = LEAGUE_COUNTRY_NAME[league]!;
    for (const clubName of leagueClubs[league]) {
      const norm = clubName
        .toLowerCase()
        .replace(/[^\w\s]/g, "")
        .replace(/\s+/g, " ")
        .trim();
      if (seen.has(norm)) continue;
      seen.add(norm);

      const qId = verifiedDomestic[norm];
      if (!qId) {
        clubs.push({
          id: `club-${norm.replace(/\s+/g, "-")}`,
          name: clubName,
          country: countryName,
          league,
          inChampionsLeague: UCL_TOP5_CLUBS.has(clubName),
          stadium: undefined,
          founded: undefined,
          wikidataId: undefined,
          wikipediaUrl: undefined,
        });
        continue;
      }

      const ent = entities[qId] as Record<string, unknown>;
      const wikiTitle = ent.wikipediaTitle as string | undefined;
      const wikipediaUrl = wikiTitle
        ? `https://en.wikipedia.org/wiki/${wikiTitle.replace(/ /g, "_")}`
        : undefined;
      const stadiumId = ent.stadiumId as string | undefined;
      const countryId = ent.countryId as string | undefined;
      const stadiumName = stadiumId ? stadiumNames[stadiumId] : undefined;
      const resolvedCountry = countryId ? countryNames[countryId] : countryName;

      clubs.push({
        id: `club-${qId}`,
        name: clubName,
        country: resolvedCountry,
        league,
        inChampionsLeague: UCL_TOP5_CLUBS.has(clubName),
        stadium: stadiumName,
        founded: ent.founded as number | undefined,
        wikidataId: qId,
        wikipediaUrl,
      });
    }
  }

  // Add UCL null clubs
  for (const clubName of UCL_NULL_CLUBS) {
    const norm = clubName
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (seen.has(norm)) continue;
    seen.add(norm);

    const qId = verifiedUcl[norm];
    if (!qId) {
      clubs.push({
        id: `club-${norm.replace(/\s+/g, "-")}`,
        name: clubName,
        country: undefined,
        league: null,
        inChampionsLeague: true,
        stadium: undefined,
        founded: undefined,
        wikidataId: undefined,
        wikipediaUrl: undefined,
      });
      continue;
    }

    const ent = entities[qId] as Record<string, unknown>;
    const wikiTitle = ent.wikipediaTitle as string | undefined;
    const wikipediaUrl = wikiTitle
      ? `https://en.wikipedia.org/wiki/${wikiTitle.replace(/ /g, "_")}`
      : undefined;
    const stadiumId = ent.stadiumId as string | undefined;
    const countryId = ent.countryId as string | undefined;
    const stadiumName = stadiumId ? stadiumNames[stadiumId] : undefined;
    const resolvedCountry = countryId ? countryNames[countryId] : undefined;

    clubs.push({
      id: `club-${qId}`,
      name: clubName,
      country: resolvedCountry,
      league: null,
      inChampionsLeague: true,
      stadium: stadiumName,
      founded: ent.founded as number | undefined,
      wikidataId: qId,
      wikipediaUrl,
    });
  }

  clubs.sort((a, b) => {
    const la = leagueOrder.indexOf(a.league as string);
    const lb = leagueOrder.indexOf(b.league as string);
    if (la === -1) return 1;
    if (lb === -1) return -1;
    if (la !== lb) return la - lb;
    return (a.name as string).localeCompare(b.name as string);
  });

  const output = {
    generatedAt: new Date().toISOString().split("T")[0],
    source: "Wikidata (CC0) + Wikipedia (CC BY-SA)",
    clubs,
  };

  writeFileSync("src/data/clubs.json", JSON.stringify(output, null, 2));
  console.log(`\nWrote ${clubs.length} clubs to src/data/clubs.json`);
  console.log(`Generated at: ${output.generatedAt}`);

  const byLeague: Record<string, number> = {};
  for (const c of clubs) {
    const l = c.league as string | null;
    byLeague[l ?? "null"] = (byLeague[l ?? "null"] || 0) + 1;
  }
  console.log("League counts:", JSON.stringify(byLeague));

  const uclCount = clubs.filter((c) => c.inChampionsLeague === true).length;
  console.log("Champions League clubs:", uclCount);

  const missingWiki: string[] = [];
  const missingStadium: string[] = [];
  const missingFounded: string[] = [];
  for (const c of clubs as Record<string, unknown>[]) {
    if (!c.wikipediaUrl) missingWiki.push(c.name as string);
    if (!c.stadium) missingStadium.push(c.name as string);
    if (c.founded === undefined) missingFounded.push(c.name as string);
  }
  console.log("Missing Wikipedia URL:", missingWiki.length);
  for (const n of missingWiki) console.log("  -", n);
  console.log("Missing stadium:", missingStadium.length);
  for (const n of missingStadium) console.log("  -", n);
  console.log("Missing founded:", missingFounded.length);
  for (const n of missingFounded) console.log("  -", n);

  console.log("\n=== UNVERIFIED CLUBS (no Wikidata URL/stadium/founded) ===");
  for (const n of unverified) console.log("  -", n);
}

function clubNameFromNorm(norm: string, clubList: string[]): string {
  return (
    clubList.find(
      (c) =>
        c
          .toLowerCase()
          .replace(/[^\w\s]/g, "")
          .replace(/\s+/g, " ")
          .trim() === norm,
    ) ?? norm
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
