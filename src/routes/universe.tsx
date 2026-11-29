import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SampleBadge } from "@/components/SiteNav";
import { clubs, players, points, type Position } from "@/lib/football-data";

export const Route = createFileRoute("/universe")({
  head: () => ({
    meta: [
      { title: "Football Universe — Half-Space" },
      {
        name: "description",
        content: "Explore clubs, players and season statistics (fictional sample data).",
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

function Universe() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Clubs");
  const [pos, setPos] = useState<Position | "ALL">("ALL");
  const sorted = [...clubs].sort((a, b) => points(b) - points(a));

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-6xl px-5 pb-20 pt-32 focus:outline-none"
    >
      <PageHeader eyebrow="03 · Explore" title="Football Universe">
        Clubs, players and numbers from an imagined league season.
      </PageHeader>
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
        <SampleBadge />
      </div>

      {tab === "Clubs" && (
        <div className="space-y-1">
          {clubs.map((c, i) => (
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
                      {c.stadium} · {c.city}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs text-muted-foreground">Est. {c.founded}</span>
              </div>
              <div className="grid grid-cols-3 border-t border-border pt-3 text-center">
                <div>
                  <div className="font-display text-2xl font-bold">{c.won}</div>
                  <div className="font-mono text-[0.6rem] text-muted-foreground">WINS</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-bold">{c.goalsFor}</div>
                  <div className="font-mono text-[0.6rem] text-muted-foreground">GOALS</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-bold text-primary">{points(c)}</div>
                  <div className="font-mono text-[0.6rem] text-muted-foreground">PTS</div>
                </div>
              </div>
              <p className="mt-3 font-mono text-[0.65rem] uppercase tracking-widest text-emerald">
                {c.style}
              </p>
              {i < clubs.length - 1 && <div className="my-3 border-t border-border/30" />}
            </div>
          ))}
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
              Fictional league standings after 20 rounds — sample data only.
            </caption>
            <thead className="font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
              <tr className="border-y border-border">
                {["#", "Club", "P", "W", "D", "L", "GF", "GA", "GD", "Pts"].map((h) => (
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
                  <td
                    className={`px-4 py-3 text-center font-mono ${i < 3 ? "text-gold" : "text-muted-foreground"}`}
                  >
                    {i + 1}
                  </td>
                  <td className="px-4 py-3 font-semibold">{c.name}</td>
                  {[
                    c.played,
                    c.won,
                    c.drawn,
                    c.lost,
                    c.goalsFor,
                    c.goalsAgainst,
                    c.goalsFor - c.goalsAgainst,
                  ].map((v, j) => (
                    <td key={j} className="px-4 py-3 text-center font-mono text-muted-foreground">
                      {v}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-center font-display text-lg font-bold text-primary">
                    {points(c)}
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
