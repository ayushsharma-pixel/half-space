// Builds src/data/clubs.json from Wikipedia API → Wikidata.
// Uses exact article titles from 2026-27 season pages.
// No search - only batch lookup via Wikipedia API.

import { writeFileSync } from "fs";

const UA = "Half-Space/1.0 (https://half-space.example; dev@example.com; contact@example.com)";

// Exact Wikipedia article titles from 2026-27 season pages and UCL page
const CLUB_TITLES: Record<string, { title: string; league: string | null; inUcl: boolean }> = {
  // Premier League
  Arsenal: { title: "Arsenal F.C.", league: "Premier League", inUcl: true },
  "Aston Villa": { title: "Aston Villa F.C.", league: "Premier League", inUcl: true },
  Bournemouth: { title: "AFC Bournemouth", league: "Premier League", inUcl: false },
  Brentford: { title: "Brentford F.C.", league: "Premier League", inUcl: false },
  "Brighton & Hove Albion": {
    title: "Brighton & Hove Albion F.C.",
    league: "Premier League",
    inUcl: false,
  },
  Chelsea: { title: "Chelsea F.C.", league: "Premier League", inUcl: false },
  "Coventry City": { title: "Coventry City F.C.", league: "Premier League", inUcl: false },
  "Crystal Palace": { title: "Crystal Palace F.C.", league: "Premier League", inUcl: false },
  Everton: { title: "Everton F.C.", league: "Premier League", inUcl: false },
  Fulham: { title: "Fulham F.C.", league: "Premier League", inUcl: false },
  "Hull City": { title: "Hull City A.F.C.", league: "Premier League", inUcl: false },
  "Ipswich Town": { title: "Ipswich Town F.C.", league: "Premier League", inUcl: false },
  "Leeds United": { title: "Leeds United F.C.", league: "Premier League", inUcl: false },
  Liverpool: { title: "Liverpool F.C.", league: "Premier League", inUcl: true },
  "Manchester City": { title: "Manchester City F.C.", league: "Premier League", inUcl: true },
  "Manchester United": { title: "Manchester United F.C.", league: "Premier League", inUcl: true },
  "Newcastle United": { title: "Newcastle United F.C.", league: "Premier League", inUcl: false },
  "Nottingham Forest": { title: "Nottingham Forest F.C.", league: "Premier League", inUcl: false },
  Sunderland: { title: "Sunderland A.F.C.", league: "Premier League", inUcl: false },
  "Tottenham Hotspur": { title: "Tottenham Hotspur F.C.", league: "Premier League", inUcl: false },

  // La Liga
  Alavés: { title: "Deportivo Alavés", league: "La Liga", inUcl: false },
  "Athletic Bilbao": { title: "Athletic Bilbao", league: "La Liga", inUcl: false },
  "Atlético Madrid": { title: "Atlético Madrid", league: "La Liga", inUcl: true },
  Barcelona: { title: "FC Barcelona", league: "La Liga", inUcl: true },
  "Celta Vigo": { title: "Celta de Vigo", league: "La Liga", inUcl: false },
  "Deportivo A Coruña": { title: "Deportivo de La Coruña", league: "La Liga", inUcl: false },
  Elche: { title: "Elche CF", league: "La Liga", inUcl: false },
  Espanyol: { title: "RCD Espanyol", league: "La Liga", inUcl: false },
  Getafe: { title: "Getafe CF", league: "La Liga", inUcl: false },
  Levante: { title: "Levante UD", league: "La Liga", inUcl: false },
  Málaga: { title: "Málaga CF", league: "La Liga", inUcl: false },
  Osasuna: { title: "CA Osasuna", league: "La Liga", inUcl: false },
  "Racing Santander": { title: "Racing de Santander", league: "La Liga", inUcl: false },
  "Rayo Vallecano": { title: "Rayo Vallecano", league: "La Liga", inUcl: false },
  "Real Betis": { title: "Real Betis", league: "La Liga", inUcl: true },
  "Real Madrid": { title: "Real Madrid CF", league: "La Liga", inUcl: true },
  "Real Sociedad": { title: "Real Sociedad", league: "La Liga", inUcl: false },
  Sevilla: { title: "Sevilla FC", league: "La Liga", inUcl: false },
  Valencia: { title: "Valencia CF", league: "La Liga", inUcl: false },
  Villarreal: { title: "Villarreal CF", league: "La Liga", inUcl: true },

  // Serie A
  Atalanta: { title: "Atalanta BC", league: "Serie A", inUcl: false },
  Bologna: { title: "Bologna FC 1909", league: "Serie A", inUcl: false },
  Cagliari: { title: "Cagliari Calcio", league: "Serie A", inUcl: false },
  Como: { title: "Como 1907", league: "Serie A", inUcl: true },
  Fiorentina: { title: "ACF Fiorentina", league: "Serie A", inUcl: false },
  Frosinone: { title: "Frosinone Calcio", league: "Serie A", inUcl: false },
  Genoa: { title: "Genoa CFC", league: "Serie A", inUcl: false },
  "Inter Milan": { title: "Inter Milan", league: "Serie A", inUcl: true },
  Juventus: { title: "Juventus FC", league: "Serie A", inUcl: false },
  Lazio: { title: "SS Lazio", league: "Serie A", inUcl: true },
  Lecce: { title: "US Lecce", league: "Serie A", inUcl: false },
  "AC Milan": { title: "AC Milan", league: "Serie A", inUcl: false },
  Monza: { title: "AC Monza", league: "Serie A", inUcl: false },
  Napoli: { title: "SSC Napoli", league: "Serie A", inUcl: true },
  Parma: { title: "Parma Calcio 1913", league: "Serie A", inUcl: false },
  Roma: { title: "AS Roma", league: "Serie A", inUcl: true },
  Sassuolo: { title: "US Sassuolo Calcio", league: "Serie A", inUcl: false },
  Torino: { title: "Torino FC", league: "Serie A", inUcl: false },
  Udinese: { title: "Udinese Calcio", league: "Serie A", inUcl: false },
  Venezia: { title: "Venezia FC", league: "Serie A", inUcl: false },

  // Bundesliga
  "FC Augsburg": { title: "FC Augsburg", league: "Bundesliga", inUcl: false },
  "Union Berlin": { title: "1. FC Union Berlin", league: "Bundesliga", inUcl: false },
  "Werder Bremen": { title: "SV Werder Bremen", league: "Bundesliga", inUcl: false },
  "Borussia Dortmund": { title: "Borussia Dortmund", league: "Bundesliga", inUcl: true },
  "SV Elversberg": { title: "SV Elversberg", league: "Bundesliga", inUcl: false },
  "Eintracht Frankfurt": { title: "Eintracht Frankfurt", league: "Bundesliga", inUcl: true },
  "SC Freiburg": { title: "SC Freiburg", league: "Bundesliga", inUcl: false },
  "Hamburger SV": { title: "Hamburger SV", league: "Bundesliga", inUcl: false },
  "TSG Hoffenheim": { title: "TSG 1899 Hoffenheim", league: "Bundesliga", inUcl: false },
  "1. FC Köln": { title: "1. FC Köln", league: "Bundesliga", inUcl: false },
  "RB Leipzig": { title: "RB Leipzig", league: "Bundesliga", inUcl: true },
  "Bayer Leverkusen": { title: "Bayer 04 Leverkusen", league: "Bundesliga", inUcl: false },
  "Mainz 05": { title: "1. FSV Mainz 05", league: "Bundesliga", inUcl: false },
  "Bayern Munich": { title: "FC Bayern Munich", league: "Bundesliga", inUcl: true },
  "Borussia Mönchengladbach": {
    title: "Borussia Mönchengladbach",
    league: "Bundesliga",
    inUcl: false,
  },
  "SC Paderborn": { title: "SC Paderborn 07", league: "Bundesliga", inUcl: false },
  "Schalke 04": { title: "FC Schalke 04", league: "Bundesliga", inUcl: false },
  "VfB Stuttgart": { title: "VfB Stuttgart", league: "Bundesliga", inUcl: true },

  // Ligue 1
  Angers: { title: "Angers SCO", league: "Ligue 1", inUcl: false },
  Auxerre: { title: "AJ Auxerre", league: "Ligue 1", inUcl: false },
  Brest: { title: "Stade Brestois 29", league: "Ligue 1", inUcl: false },
  "Le Havre": { title: "Le Havre AC", league: "Ligue 1", inUcl: false },
  "Le Mans": { title: "Le Mans FC", league: "Ligue 1", inUcl: false },
  Lens: { title: "RC Lens", league: "Ligue 1", inUcl: true },
  Lille: { title: "Lille OSC", league: "Ligue 1", inUcl: true },
  Lorient: { title: "FC Lorient", league: "Ligue 1", inUcl: false },
  Lyon: { title: "Olympique Lyonnais", league: "Ligue 1", inUcl: false },
  Marseille: { title: "Olympique de Marseille", league: "Ligue 1", inUcl: false },
  Monaco: { title: "AS Monaco FC", league: "Ligue 1", inUcl: false },
  Nice: { title: "OGC Nice", league: "Ligue 1", inUcl: false },
  "Paris FC": { title: "Paris FC", league: "Ligue 1", inUcl: false },
  "Paris Saint-Germain": { title: "Paris Saint-Germain FC", league: "Ligue 1", inUcl: true },
  Rennes: { title: "Stade Rennais FC", league: "Ligue 1", inUcl: false },
  Strasbourg: { title: "RC Strasbourg Alsace", league: "Ligue 1", inUcl: false },
  Toulouse: { title: "Toulouse FC", league: "Ligue 1", inUcl: false },
  Troyes: { title: "ES Troyes AC", league: "Ligue 1", inUcl: false },

  // UCL null clubs (outside top 5)
  "Club Brugge": { title: "Club Brugge KV", league: null, inUcl: true },
  Galatasaray: { title: "Galatasaray S.K.", league: null, inUcl: true },
  Fenerbahçe: { title: "Fenerbahçe S.K.", league: null, inUcl: true },
  "Bodø/Glimt": { title: "FK Bodø/Glimt", league: null, inUcl: true },
  LASK: { title: "LASK", league: null, inUcl: true },
  Porto: { title: "FC Porto", league: null, inUcl: true },
  Viking: { title: "Viking FK", league: null, inUcl: true },
  "Shakhtar Donetsk": { title: "Shakhtar Donetsk", league: null, inUcl: true },
  "PSV Eindhoven": { title: "PSV Eindhoven", league: null, inUcl: true },
  "AEK Athens": { title: "AEK Athens F.C.", league: null, inUcl: true },
  Feyenoord: { title: "Feyenoord", league: null, inUcl: true },
  Sabah: { title: "Sabah FC", league: null, inUcl: true },
  "Slavia Prague": { title: "SK Slavia Prague", league: null, inUcl: true },
  "Slovan Bratislava": { title: "ŠK Slovan Bratislava", league: null, inUcl: true },
  "Sporting CP": { title: "Sporting CP", league: null, inUcl: true },
};

const LEAGUE_COUNTRY_NAME: Record<string, string> = {
  "Premier League": "England",
  "La Liga": "Spain",
  "Serie A": "Italy",
  Bundesliga: "Germany",
  "Ligue 1": "France",
};

const FOOTBALL_CLUB_QIDS = new Set(["Q476028", "Q103229495"]);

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

interface WikidataEntity {
  claims?: Record<string, { mainsnak?: { datavalue?: { value?: { id?: string } } } }[]>;
  labels?: { en?: { value: string } };
  sitelinks?: { enwiki?: { title: string } };
}

// Batch lookup Wikipedia article titles → Wikidata QIDs
async function batchGetQids(titles: string[]): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  for (let i = 0; i < titles.length; i += 50) {
    const batch = titles.slice(i, i + 50);
    const titlesParam = batch.map((t) => encodeURIComponent(t.replace(/ /g, "_"))).join("|");
    const url = `https://en.wikipedia.org/w/api.php?action=query&prop=pageprops&ppprop=wikibase_item&redirects=1&format=json&origin=*&titles=${titlesParam}`;
    const data = (await fetchJson(url)) as {
      query?: {
        pages?: Record<string, { pageprops?: { wikibase_item?: string }; title?: string }>;
      };
    };
    const pages = data.query?.pages ?? {};
    for (const [, page] of Object.entries(pages)) {
      if (page.pageprops?.wikibase_item && page.title) {
        result.set(page.title.replace(/_/g, " "), page.pageprops.wikibase_item);
      }
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  return result;
}

// Batch fetch Wikidata entity details
async function batchGetEntities(qids: string[]): Promise<
  Map<
    string,
    {
      label: string;
      p31: string[];
      stadiumId?: string;
      countryId?: string;
      founded?: number;
      wikipediaTitle?: string;
    }
  >
> {
  const result = new Map();
  for (let i = 0; i < qids.length; i += 50) {
    const batch = qids.slice(i, i + 50);
    const ids = batch.join("|");
    const url = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${ids}&props=claims|labels|sitelinks&format=json&origin=*`;
    const data = (await fetchJson(url)) as { entities?: Record<string, WikidataEntity> };
    const entities = data.entities ?? {};
    for (const [qid, ent] of Object.entries(entities)) {
      const claims = ent.claims ?? {};
      const instanceOf = claims.P31 ?? [];
      const p31 = instanceOf
        .map((c) => c.mainsnak?.datavalue?.value?.id)
        .filter((id): id is string => Boolean(id));
      const stadiumId = claims.P115?.[0]?.mainsnak?.datavalue?.value?.id;
      const countryId = claims.P17?.[0]?.mainsnak?.datavalue?.value?.id;
      const foundedRaw = claims.P571?.[0]?.mainsnak?.datavalue?.value;
      let founded: number | undefined;
      if (foundedRaw && typeof foundedRaw === "object" && "time" in foundedRaw) {
        const timeStr = (foundedRaw as { time: string }).time;
        founded = parseInt(timeStr.replace(/^\+?(\d{4})-.*/, "$1"), 10);
      }
      result.set(qid, {
        label: ent.labels?.en?.value ?? "",
        p31,
        stadiumId,
        countryId,
        founded,
        wikipediaTitle: ent.sitelinks?.enwiki?.title,
      });
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  return result;
}

// Batch resolve names for stadium/country IDs
async function batchResolveNames(ids: string[]): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  const unique = [...new Set(ids)].filter(Boolean);
  for (let i = 0; i < unique.length; i += 50) {
    const batch = unique.slice(i, i + 50);
    const idsStr = batch.join("|");
    const url = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${idsStr}&props=labels&format=json&origin=*`;
    const data = (await fetchJson(url)) as {
      entities?: Record<string, { labels?: { en?: { value: string } } }>;
    };
    const entities = data.entities ?? {};
    for (const [id, ent] of Object.entries(entities)) {
      result.set(id, ent.labels?.en?.value ?? id);
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  return result;
}

function isAcceptedFootballClub(p31: string[]): boolean {
  // Must have Q476028 or Q103229495 as a P31 value
  return p31.some((id) => FOOTBALL_CLUB_QIDS.has(id));
}

async function main() {
  const leagueOrder = ["Premier League", "La Liga", "Serie A", "Bundesliga", "Ligue 1"];

  // Collect all clubs
  const allClubs = Object.entries(CLUB_TITLES).map(([name, info]) => ({
    name,
    title: info.title,
    league: info.league,
    inUcl: info.inUcl,
  }));

  // Step 1: Batch lookup QIDs from Wikipedia titles
  console.log("Step 1: Looking up QIDs from Wikipedia article titles...");
  const titles = allClubs.map((c) => c.title);
  const titleToQid = await batchGetQids(titles);
  console.log(`  Resolved ${titleToQid.size} of ${titles.length} titles`);

  // Step 2: Fetch Wikidata entities for resolved QIDs
  const qids = [...new Set(titleToQid.values())];
  console.log(`Step 2: Fetching ${qids.length} Wikidata entities...`);
  const entities = await batchGetEntities(qids);

  // Step 3: Resolve stadium/country names
  const stadiumIds = new Set<string>();
  const countryIds = new Set<string>();
  for (const ent of entities.values()) {
    if (ent.stadiumId) stadiumIds.add(ent.stadiumId);
    if (ent.countryId) countryIds.add(ent.countryId);
  }
  console.log(`Step 3: Resolving ${stadiumIds.size} stadiums and ${countryIds.size} countries...`);
  const stadiumNames = await batchResolveNames([...stadiumIds]);
  const countryNames = await batchResolveNames([...countryIds]);

  // Step 4: Build club records
  console.log("Step 4: Building club records...");
  const clubs: Record<string, unknown>[] = [];
  const seen = new Set<string>();
  const changed: string[] = [];
  const unresolved: string[] = [];

  for (const { name, title, league, inUcl } of allClubs) {
    const norm = name
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (seen.has(norm)) continue;
    seen.add(norm);

    const qid = titleToQid.get(title);
    const countryName = league ? LEAGUE_COUNTRY_NAME[league]! : undefined;

    if (!qid) {
      console.log(`  ${name} (${title}): No QID resolved`);
      unresolved.push(name);
      clubs.push({
        id: `club-${norm.replace(/\s+/g, "-")}`,
        name,
        country: countryName,
        league,
        inChampionsLeague: inUcl,
        stadium: undefined,
        founded: undefined,
        wikidataId: undefined,
        wikipediaUrl: undefined,
      });
      continue;
    }

    const ent = entities.get(qid);
    if (!ent) {
      console.log(`  ${name} (${title}): No entity data for ${qid}`);
      unresolved.push(name);
      clubs.push({
        id: `club-${norm.replace(/\s+/g, "-")}`,
        name,
        country: countryName,
        league,
        inChampionsLeague: inUcl,
        stadium: undefined,
        founded: undefined,
        wikidataId: undefined,
        wikipediaUrl: undefined,
      });
      continue;
    }

    // Check P31 - must have football club QID
    const accepted = isAcceptedFootballClub(ent.p31);

    console.log(
      `  ${name} (${title}): QID=${qid}, P31=[${ent.p31.join(", ")}], accepted=${accepted}`,
    );

    if (!accepted) {
      console.log(`    -> NOT a football club, leaving unresolved`);
      unresolved.push(name);
      clubs.push({
        id: `club-${norm.replace(/\s+/g, "-")}`,
        name,
        country: countryName,
        league,
        inChampionsLeague: inUcl,
        stadium: undefined,
        founded: undefined,
        wikidataId: undefined,
        wikipediaUrl: undefined,
      });
      continue;
    }

    const wikiTitle = ent.wikipediaTitle;
    const wikipediaUrl = wikiTitle
      ? `https://en.wikipedia.org/wiki/${wikiTitle.replace(/ /g, "_")}`
      : undefined;
    const stadiumName = ent.stadiumId ? stadiumNames.get(ent.stadiumId) : undefined;
    const resolvedCountry = ent.countryId ? countryNames.get(ent.countryId) : countryName;

    clubs.push({
      id: `club-${qid}`,
      name,
      country: resolvedCountry,
      league,
      inChampionsLeague: inUcl,
      stadium: stadiumName,
      founded: ent.founded,
      wikidataId: qid,
      wikipediaUrl,
    });
  }

  // Sort clubs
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

  const missingWiki = clubs.filter((c) => !c.wikipediaUrl).map((c) => c.name as string);
  console.log("Unresolved clubs (no wikipediaUrl):", missingWiki.length);
  for (const n of missingWiki) console.log("  -", n);

  if (changed.length > 0) {
    console.log("\nClubs with QID changes:");
    for (const c of changed) console.log("  -", c);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
