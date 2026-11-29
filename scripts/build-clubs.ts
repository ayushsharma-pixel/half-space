// Builds src/data/clubs.json from Wikidata + curated league cross-check.
// League membership sourced from 2026-27 Wikipedia season pages.
// Uses wbsearchentities for name->QID lookup, then wbgetentities (batched)
// for founded year, stadium, country, and Wikipedia sitelink.
// No logos or crests.

import { writeFileSync } from "fs";

const UA = "Half-Space/1.0 (https://half-space.example; dev@example.com)";

const LEAGUE_CLUBS: Record<string, string[]> = {
  "Premier League": [
    "Arsenal",
    "Aston Villa",
    "Bournemouth",
    "Brentford",
    "Brighton & Hove Albion",
    "Chelsea",
    "Crystal Palace",
    "Everton",
    "Fulham",
    "Ipswich Town",
    "Leicester City",
    "Liverpool",
    "Manchester City",
    "Manchester United",
    "Newcastle United",
    "Nottingham Forest",
    "Southampton",
    "Tottenham Hotspur",
    "West Ham United",
    "Wolverhampton Wanderers",
  ],
  "La Liga": [
    "Alavés",
    "Athletic Bilbao",
    "Atlético Madrid",
    "Barcelona",
    "Celta Vigo",
    "Espanyol",
    "Getafe",
    "Girona",
    "Las Palmas",
    "Leganés",
    "Mallorca",
    "Osasuna",
    "Rayo Vallecano",
    "Real Betis",
    "Real Madrid",
    "Real Sociedad",
    "Sevilla",
    "Valencia",
    "Valladolid",
    "Villarreal",
  ],
  "Serie A": [
    "Atalanta",
    "Bologna",
    "Cagliari",
    "Como",
    "Empoli",
    "Fiorentina",
    "Genoa",
    "Hellas Verona",
    "Internazionale",
    "Juventus",
    "Lazio",
    "Lecce",
    "Milan",
    "Monza",
    "Napoli",
    "Parma",
    "Roma",
    "Torino",
    "Udinese",
    "Venezia",
  ],
  Bundesliga: [
    "Augsburg",
    "Bochum",
    "Borussia Dortmund",
    "Eintracht Frankfurt",
    "Freiburg",
    "1. FC Heidenheim",
    "1899 Hoffenheim",
    "Holstein Kiel",
    "Bayer Leverkusen",
    "1. FSV Mainz 05",
    "Borussia Mönchengladbach",
    "Bayern Munich",
    "RB Leipzig",
    "FC St. Pauli",
    "VfB Stuttgart",
    "1. FC Union Berlin",
    "SV Werder Bremen",
    "VfL Wolfsburg",
  ],
  "Ligue 1": [
    "Angers",
    "AJ Auxerre",
    "Stade Brestois 29",
    "Le Havre AC",
    "RC Lens",
    "Lille OSC",
    "Olympique Lyonnais",
    "Olympique de Marseille",
    "AS Monaco",
    "Montpellier HSC",
    "FC Nantes",
    "OGC Nice",
    "Paris Saint-Germain",
    "Stade de Reims",
    "Stade Rennais",
    "AS Saint-Étienne",
    "RC Strasbourg Alsace",
    "Toulouse FC",
  ],
};

const CHAMPIONS_LEAGUE_26_27 = new Set([
  "Aston Villa",
  "Barcelona",
  "Bayern Munich",
  "Borussia Dortmund",
  "Celtic",
  "Club Brugge",
  "Dinamo Zagreb",
  "Feyenoord",
  "Inter Milan",
  "Juventus",
  "Lille",
  "Liverpool",
  "Manchester City",
  "Monaco",
  "Paris Saint-Germain",
  "Real Madrid",
  "Stuttgart",
]);

const LEAGUE_COUNTRY_QID: Record<string, string> = {
  "Premier League": "Q21",
  "La Liga": "Q29",
  "Serie A": "Q38",
  Bundesliga: "Q183",
  "Ligue 1": "Q142",
};

const LEAGUE_COUNTRY_NAME: Record<string, string> = {
  "Premier League": "England",
  "La Liga": "Spain",
  "Serie A": "Italy",
  Bundesliga: "Germany",
  "Ligue 1": "France",
};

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

// Search Wikidata for a football club matching the name in the given country.
// Returns the QID of the best match, or null.
async function searchClub(name: string, countryQid: string): Promise<string | null> {
  const url = `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(name)}&language=en&format=json&type=item&limit=10`;
  try {
    const data = await fetchJson(url);
    const results = data.search ?? [];
    for (const result of results) {
      const desc = (result.description ?? "").toLowerCase();
      // Must look like a football club
      if (!desc.includes("football club") && !desc.includes("association football club")) continue;
      // Must be in the right country
      if (!desc.includes(QID_COUNTRY_NAME[countryQid]!.toLowerCase())) continue;
      return result.id;
    }
  } catch (err) {
    console.warn(`Search failed for "${name}":`, err);
  }
  return null;
}

const QID_COUNTRY_NAME: Record<string, string> = {
  Q21: "England",
  Q29: "Spain",
  Q38: "Italy",
  Q183: "Germany",
  Q142: "France",
};

// Batch fetch entity details for multiple QIDs
async function fetchEntities(qIds: string[]): Promise<Record<string, unknown>> {
  const result: Record<string, unknown> = {};
  for (let i = 0; i < qIds.length; i += 50) {
    const batch = qIds.slice(i, i + 50);
    const ids = batch.join("|");
    const url = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${ids}&props=claims|labels|sitelinks&format=json&origin=*`;
    try {
      const data = (await fetchJson(url)) as { entities?: Record<string, unknown> };
      const entities = data.entities ?? {};
      for (const [qId, ent] of Object.entries(entities)) {
        const e = ent as Record<string, unknown>;
        const claims = e.claims ?? {};

        const getClaim = (prop: string): unknown => {
          const arr = claims[prop];
          return (arr as unknown[])?.[0]?.mainsnak?.datavalue?.value;
        };

        const foundedRaw = getClaim("P571");
        const foundedYear = foundedRaw?.time
          ? parseInt(foundedRaw.time.replace(/^\+?(\d{4})-.*/, "$1"), 10)
          : undefined;

        const stadiumId = getClaim("P115")?.id;
        const countryId = getClaim("P17")?.id;

        result[qId] = {
          label: e.labels?.en?.value ?? "",
          founded: foundedYear,
          stadiumId,
          countryId,
          wikipediaTitle: e.sitelinks?.enwiki?.title,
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
        result[id] = (ent as Record<string, unknown>).labels?.en?.value ?? id;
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

  // Step 1: Find QIDs for all league clubs via wbsearchentities
  console.log("Step 1: Searching Wikidata for club QIDs...");
  const clubQIds: Record<string, string> = {};
  let foundCount = 0;
  let notFoundCount = 0;

  for (const league of leagueOrder) {
    const countryQid = LEAGUE_COUNTRY_QID[league]!;
    for (const clubName of LEAGUE_CLUBS[league]) {
      const norm = clubName
        .toLowerCase()
        .replace(/[^\w\s]/g, "")
        .replace(/\s+/g, " ")
        .trim();
      const qId = await searchClub(clubName, countryQid);
      if (qId) {
        clubQIds[norm] = qId;
        foundCount++;
      } else {
        notFoundCount++;
      }
      process.stdout.write(".");
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  console.log(`\nFound: ${foundCount}, Not found: ${notFoundCount}`);

  // Step 2: Batch fetch entity details
  console.log("Step 2: Fetching entity details...");
  const allQIds = Object.values(clubQIds);
  const entities = await fetchEntities(allQIds);

  // Step 3: Resolve stadium and country names
  const stadiumIds = new Set<string>();
  const countryIds = new Set<string>();
  for (const ent of Object.values(entities) as Record<string, unknown>[]) {
    if ((ent as Record<string, unknown>).stadiumId)
      stadiumIds.add((ent as Record<string, unknown>).stadiumId as string);
    if ((ent as Record<string, unknown>).countryId)
      countryIds.add((ent as Record<string, unknown>).countryId as string);
  }
  console.log(`Step 3: Resolving ${stadiumIds.size} stadiums and ${countryIds.size} countries...`);
  const stadiumNames = await resolveNames(Array.from(stadiumIds));
  const countryNames = await resolveNames(Array.from(countryIds));

  // Step 4: Build club records
  console.log("Step 4: Building club records...");
  const clubs: Record<string, unknown>[] = [];
  const seen = new Set<string>();
  const missingWikiUrl: string[] = [];
  const notInWikidata: string[] = [];

  for (const league of leagueOrder) {
    const countryName = LEAGUE_COUNTRY_NAME[league]!;
    for (const clubName of LEAGUE_CLUBS[league]) {
      const norm = clubName
        .toLowerCase()
        .replace(/[^\w\s]/g, "")
        .replace(/\s+/g, " ")
        .trim();
      if (seen.has(norm)) continue;
      seen.add(norm);

      const qId = clubQIds[norm];
      // Construct Wikipedia URL from club name (fallback when no Wikidata sitelink)
      const wikiName = clubName.replace(/ /g, "_");
      const constructedWikiUrl = `https://en.wikipedia.org/wiki/${wikiName}`;

      if (!qId) {
        notInWikidata.push(clubName);
        clubs.push({
          id: `club-${norm.replace(/\s+/g, "-")}`,
          name: clubName,
          country: countryName,
          league,
          inChampionsLeague: CHAMPIONS_LEAGUE_26_27.has(clubName),
          stadium: undefined,
          founded: undefined,
          wikidataId: undefined,
          wikipediaUrl: constructedWikiUrl,
        });
        continue;
      }

      const ent = entities[qId];
      const wikiTitle = ent?.wikipediaTitle;
      const wikipediaUrl = wikiTitle
        ? `https://en.wikipedia.org/wiki/${wikiTitle.replace(/ /g, "_")}`
        : constructedWikiUrl;

      const stadiumName = ent?.stadiumId ? stadiumNames[ent.stadiumId] : undefined;

      clubs.push({
        id: `club-${qId}`,
        name: clubName,
        country: countryName,
        league,
        inChampionsLeague: CHAMPIONS_LEAGUE_26_27.has(clubName),
        stadium: stadiumName,
        founded: ent?.founded,
        wikidataId: qId,
        wikipediaUrl,
      });
    }
  }

  clubs.sort((a, b) => {
    const la = leagueOrder.indexOf(a.league);
    const lb = leagueOrder.indexOf(b.league);
    if (la !== lb) return la - lb;
    return a.name.localeCompare(b.name);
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
    byLeague[c.league] = (byLeague[c.league] || 0) + 1;
  }
  console.log("League counts:", JSON.stringify(byLeague));

  const uclCount = clubs.filter((c) => c.inChampionsLeague).length;
  console.log("Champions League clubs:", uclCount);

  if (missingWikiUrl.length > 0) {
    console.log("Missing Wikipedia URLs:", missingWikiUrl.length);
    for (const n of missingWikiUrl) console.log("  -", n);
  }
  if (notInWikidata.length > 0) {
    console.log("Not in Wikidata:", notInWikidata.length);
    for (const n of notInWikidata) console.log("  -", n);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
