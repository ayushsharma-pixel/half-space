import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/SiteNav";
import { players, points, type Position } from "@/lib/football-data";
import { clubs, generatedAt, dataSource, type LeagueName } from "@/data";

export const Route = createFileRoute("/universe")({
  head: () => ({
    meta: [
      { title: "Football Universe — Half-Space" },
      {
        name: "description",
        content:
          "Explore clubs, players and season statistics. Club data from Wikidata (CC0) and Wikipedia (CC BY-SA 4.0).",
      },
      { property: "og:title", content: "Football Universe — Half-Space" },
      {
        property: "og:description",
        content: "A polished explorer for clubs, players and football statistics.",
      },
    ],
  }),
  component: Universe,
});

const tabs = ["Clubs", "Players", "Table"] as const;

const LEAGUE_FILTERS: ReadonlyArray<LeagueName | "Champions League" | "All"> = [
  "All",
  "Champions League",
  "Premier League",
  "La Liga",
  "Serie A",
  "Bundesliga",
  "Ligue 1",
];

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between font-mono text-[0.65rem] text-muted-foreground">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="mt-1 h-1 rounded-full bg-secondary">
        <div className="h-full rounded-full bg-primary" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function Universe() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Clubs");
  const [pos, setPos] = useState<Position | "ALL">("ALL");
  const [league, setLeague] = useState<LeagueName | "Champions League" | "All">("All");
  const [search, setSearch] = useState("");

  const normSearch = normalize(search);

  const clubRows = clubs.filter((c) => {
    if (league === "Champions League") {
      if (!c.inChampionsLeague) return false;
    } else if (league !== "All") {
      if (c.league !== league) return false;
    }
    if (normSearch && !normalize(c.name).includes(normSearch)) return false;
    return true;
  });

  const sorted = [...clubRows].sort((a, b) => {
    const la = a.league ?? "";
    const lb = b.league ?? "";
    if (la !== lb) return la.localeCompare(lb);
    return a.name.localeCompare(b.name);
  });

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-6xl px-5 pb-20 pt-32 focus:outline-none"
    >
      <PageHeader eyebrow="03 · Explore" title="Football Universe">
        Club data from Wikidata (CC0) and Wikipedia season pages (CC BY-SA 4.0).
      </PageHeader>

      <div className="mb-6 rounded-controls border border-background p-4 text-sm">
        <p className="font-mono text-xs text-muted-foreground">
          Data as of {generatedAt} · {dataSource}
        </p>
        <p className="mt-1 font-mono text-[0.6rem] text-muted-foreground">
          Half-Space is not affiliated with any club, league or competition.{" "}
          <a
            href="/docs/data-sources.md"
            className="text-emerald underline underline-offset-4 hover:text-emerald/80"
            target="_blank"
            rel="noopener noreferrer"
          >
            Full sources & licences
          </a>
        </p>
      </div>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-full p-1" role="tablist">
          {tabs.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className="rounded-full px-5 py-2 text-sm text-muted-foreground transition-colors aria-selected:bg-primary aria-selected:text-primary-foreground"
            >
              {t}
            </button>
          ))}
        </div>
        <div className="hidden md:flex items-center gap-2">
          <label className="font-mono text-[0.65rem] text-muted-foreground">League</label>
          {LEAGUE_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setLeague(f)}
              aria-pressed={league === f}
              className="rounded-full border border-border px-3 py-1 font-mono text-xs aria-pressed:border-gold aria-pressed:text-gold"
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {search.length > 0 && (
        <div className="mb-4 font-mono text-[0.65rem] text-muted-foreground">
          Search: “{search}”
        </div>
      )}

      {tab === "Clubs" && (
        <div className="space-y-1">
          {sorted.map((c, i) => (
            <div key={c.id} className="panel p-4 flex flex-col">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full border border-gold/50 font-display text-lg font-bold text-gold">
                    {c.name
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold uppercase">{c.name}</h2>
                    <p className="text-sm text-muted-foreground">
                      {c.country ? c.country + " · " : ""}
                      {c.league ? c.league : c.inChampionsLeague ? "Champions League" : ""}
                      {c.founded ? ` · Est. ${c.founded}` : ""}
                    </p>
                    {c.wikipediaUrl && (
                      <a
                        href={c.wikipediaUrl}
                        className="font-mono text-[0.6rem] text-emerald underline underline-offset-4 hover:text-emerald/80"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Wikipedia
                      </a>
                    )}
                  </div>
                </div>
                {c.inChampionsLeague && (
                  <span className="font-mono text-xs text-gold border border-gold/30 px-2 py-0.5 rounded">
                    UCL
                  </span>
                )}
              </div>
              {c.stadium && (
                <p className="mt-2 font-mono text-[0.65rem] text-muted-foreground">{c.stadium}</p>
              )}
              {i < sorted.length - 1 && <div className="my-3 border-t border-border/30" />}
            </div>
          ))}
          {sorted.length === 0 && (
            <div className="panel p-10 text-center font-mono text-xs text-muted-foreground">
              No clubs match your filters.
            </div>
          )}
        </div>
      )}

      {tab === "Players" && (
        <>
          <div className="mb-5 flex flex-wrap gap-2">
            {(["ALL", "GK", "DEF", "MID", "FWD"] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPos(p)}
                aria-pressed={pos === p}
                className="rounded-full border border-border px-4 py-1 font-mono text-xs aria-pressed:border-gold aria-pressed:text-gold"
              >
                {p}
              </button>
            ))}
          </div>
          <div className="space-y-1">
            {players
              .filter((p) => pos === "ALL" || p.position === pos)
              .map((p, i) => (
                <div key={p.id} className="panel p-4 flex flex-col">
                  <div className="flex items-center gap-4 mb-2">
                    <div className="font-display text-5xl font-extrabold text-gold">{p.rating}</div>
                    <div>
                      <h2 className="text-2xl font-bold uppercase leading-none">{p.name}</h2>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {p.role} · {p.club} · {p.nation}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                    <Stat label="PACE" value={p.pace} />
                    <Stat label="PASSING" value={p.passing} />
                    <Stat label="SHOOTING" value={p.shooting} />
                    <Stat label="DEFENDING" value={p.defending} />
                  </div>
                  {i < players.filter((x) => pos === "ALL" || x.position === pos).length - 1 && (
                    <div className="my-3 border-t border-border/30" />
                  )}
                </div>
              ))}
          </div>
        </>
      )}

      {tab === "Table" && (
        <div className="panel overflow-x-auto rounded-panels">
          <table className="w-full text-sm">
            <caption className="p-4 text-left font-mono text-xs text-muted-foreground">
              Clubs — real data from Wikidata (CC0) and Wikipedia (CC BY-SA 4.0).
            </caption>
            <thead className="font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
              <tr className="border-y border-border">
                {["#", "Club", "Country", "League", "Founded", "Stadium", "UCL"].map((h) => (
                  <th key={h} className={`px-4 py-3 ${h === "Club" ? "text-left" : "text-center"}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((c, i) => (
                <tr
                  key={c.id}
                  className="border-b border-border transition-colors hover:bg-accent/50"
                >
                  <td className="px-4 py-3 text-center font-mono text-muted-foreground">{i + 1}</td>
                  <td className="px-4 py-3 font-semibold">{c.name}</td>
                  <td className="px-4 py-3 text-center font-mono text-muted-foreground">
                    {c.country ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-center font-mono text-muted-foreground">
                    {c.league ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-center font-mono text-muted-foreground">
                    {c.founded ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-center font-mono text-muted-foreground">
                    {c.stadium ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {c.inChampionsLeague ? (
                      <span className="font-mono text-[0.6rem] text-gold border border-gold/30 px-2 py-0.5 rounded">
                        UCL
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
