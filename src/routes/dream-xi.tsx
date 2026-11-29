import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Search, RotateCcw, X, Copy } from "lucide-react";
import { Pitch } from "@/components/Pitch";
import { PageHeader } from "@/components/SiteNav";
import { formations, formationNames, type FormationName } from "@/lib/football-data";
import {
  players,
  type Squad,
  type Player,
  validateSquad,
  loadStoredSquad,
  saveSquad,
  clearStoredSquad,
  compatiblePlayersForSlot,
  migrateSquadOnFormationChange,
} from "@/data";

const TOUCH = "min-h-[2.75rem] min-w-[2.75rem]";

const SHIRT_NUMBERS: Record<FormationName, Record<string, number>> = {
  "4-3-3": { gk: 1, lb: 3, lcb: 5, rcb: 4, rb: 2, lcm: 8, cdm: 6, rcm: 10, lw: 11, st: 9, rw: 7 },
  "4-2-3-1": {
    gk: 1,
    lb: 3,
    lcb: 5,
    rcb: 4,
    rb: 2,
    ldm: 6,
    rdm: 8,
    lam: 11,
    cam: 10,
    ram: 7,
    st: 9,
  },
  "3-5-2": {
    gk: 1,
    lcb: 5,
    cb: 4,
    rcb: 2,
    lwb: 3,
    lcm: 8,
    cdm: 6,
    rcm: 10,
    rwb: 7,
    lst: 9,
    rst: 11,
  },
};

export const Route = createFileRoute("/dream-xi")({
  head: () => ({
    meta: [
      { title: "Dream XI — Half-Space" },
      {
        name: "description",
        content: "Assemble your ultimate starting eleven position by position.",
      },
    ],
  }),
  component: DreamXI,
});

function PlayerCard({
  p,
  onClick,
  active,
  disabled,
}: {
  p: Player;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
}) {
  const other = p.otherPositions.length > 0 ? ` · also ${p.otherPositions.join(", ")}` : "";
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`group relative flex w-full items-center gap-3 rounded-controls p-3 text-left transition-all hover:border-primary/50 disabled:opacity-35 ${active ? "border-primary ring-2 ring-emerald" : ""} ${disabled ? "opacity-35" : ""} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2 ${TOUCH}`}
      data-active={active}
    >
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold/15 font-display text-2xl font-bold text-gold">
        {p.primaryPosition}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold">{p.name}</div>
        <div className="truncate text-xs text-muted-foreground">
          {p.nationality} · {p.clubs[0] ?? "—"}
          {other}
        </div>
      </div>
      <a
        href={p.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[0.6rem] text-muted-foreground hover:text-emerald underline underline-offset-4"
        title={`Source: ${p.name} on Wikipedia`}
      >
        source
      </a>
    </button>
  );
}

function DreamXI() {
  const [formation, setFormation] = useState<FormationName>("4-3-3");
  const [squad, setSquad] = useState<Squad>({});
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [positionFilter, setPositionFilter] = useState<string>("all");
  const searchRef = useRef<HTMLInputElement>(null);

  const slots = formations[formation];

  useEffect(() => {
    const stored = loadStoredSquad();
    if (stored) {
      setSquad(stored);
      const firstEmpty = slots.find((s) => !stored[s.id]);
      setActiveSlotId(firstEmpty?.id ?? slots[0]?.id ?? null);
    } else {
      setActiveSlotId(slots[0]?.id ?? null);
    }
  }, [slots]);

  useEffect(() => {
    saveSquad(squad);
  }, [squad]);

  const activeSlot = slots.find((s) => s.id === activeSlotId) ?? slots[0];
  const activePlayerId = activeSlot ? squad[activeSlot.id] : undefined;
  const activePlayer = activePlayerId ? players.find((p) => p.id === activePlayerId) : undefined;

  const usedPlayerIds = useMemo(() => new Set(Object.values(squad)), [squad]);
  const filledSlots = slots.filter((s) => squad[s.id]);
  const missingSlots = slots.filter((s) => !squad[s.id]);

  const compatiblePlayers = useMemo(() => {
    return players.filter((p) =>
      compatiblePlayersForSlot(activeSlot?.id ?? "gk").some((cp) => cp.id === p.id),
    );
  }, [activeSlot?.id]);

  const filteredPlayers = useMemo(() => {
    return compatiblePlayers.filter((p) => {
      if (usedPlayerIds.has(p.id)) return false;
      if (positionFilter !== "all" && p.primaryPosition !== positionFilter) return false;
      if (searchQuery && !p.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  }, [compatiblePlayers, usedPlayerIds, positionFilter, searchQuery]);

  const pickPlayer = useCallback(
    (player: Player) => {
      if (!activeSlot) return;
      if (usedPlayerIds.has(player.id)) return;
      setSquad((prev) => ({ ...prev, [activeSlot.id]: player.id }));
      const nextEmpty = slots.find((s) => s.id !== activeSlot.id && !squad[s.id]);
      setActiveSlotId(nextEmpty?.id ?? null);
      searchRef.current?.blur();
    },
    [activeSlot, slots, squad, usedPlayerIds],
  );

  const clearSlot = useCallback((slotId: string) => {
    setSquad((prev) => {
      const next = { ...prev };
      delete next[slotId];
      return next;
    });
    setActiveSlotId(slotId);
  }, []);

  const changeFormation = useCallback(
    (f: FormationName) => {
      const migrated = migrateSquadOnFormationChange(squad, slots, formations[f]);
      setSquad(migrated);
      setFormation(f);
      const firstEmpty = formations[f].find((s) => !migrated[s.id]);
      setActiveSlotId(firstEmpty?.id ?? formations[f][0]?.id ?? null);
    },
    [squad, slots],
  );

  const resetSquad = useCallback(() => {
    clearStoredSquad();
    setSquad({});
    setActiveSlotId(slots[0]?.id ?? null);
  }, [slots]);

  const validation = validateSquad(squad, slots);
  const isComplete = filledSlots.length === 11 && validation.valid;

  const exportText = useMemo(() => {
    if (!isComplete) return "";
    const lines: string[] = [`Half-Space Dream XI — ${formation}`, ""];
    for (const slot of slots) {
      const playerId = squad[slot.id];
      const player = players.find((p) => p.id === playerId);
      const number = SHIRT_NUMBERS[formation][slot.id];
      lines.push(
        `${number?.toString().padStart(2, "0") ?? "--"}  ${SLOT_LABELS[slot.id] ?? slot.label}: ${player?.name ?? "—"}`,
      );
    }
    lines.push("");
    lines.push("Curated sample from Wikipedia (CC BY-SA 4.0). See docs/data-sources.md");
    return lines.join("\n");
  }, [formation, squad, slots, isComplete]);

  const copyExport = useCallback(() => {
    if (!exportText) return;
    navigator.clipboard.writeText(exportText).catch(() => {
      // Clipboard may be blocked; ignore.
    });
  }, [exportText]);

  const markers = slots.map((s) => {
    const playerId = squad[s.id];
    const player = players.find((p) => p.id === playerId);
    return {
      ...s,
      name: player?.name,
      highlight: !!playerId,
    };
  });

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-6xl px-5 pb-20 pt-32 focus:outline-none"
    >
      <PageHeader eyebrow="02 · Squad builder" title="Dream XI">
        Pick a formation, tap a position on the pitch, then choose a player. Strict rules: one
        goalkeeper, no duplicates, position-matched slots only — out-of-position picks are blocked,
        not warned.
      </PageHeader>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        {formationNames.map((f) => (
          <button
            key={f}
            onClick={() => changeFormation(f)}
            aria-pressed={formation === f}
            className={`rounded-full border border-border px-4 py-1.5 font-mono text-sm ${formation === f ? "border-primary bg-primary text-primary-foreground" : ""} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald ${TOUCH}`}
          >
            {f}
          </button>
        ))}
        <span className="inline-flex items-center gap-1.5 rounded-controls border border-gold/30 bg-gold/10 px-3 py-1 font-mono text-[0.65rem] uppercase tracking-widest text-emerald">
          Curated sample · Wikipedia sources
        </span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
        <div className="space-y-4">
          <div className="panel mx-auto aspect-[74/111] w-full max-w-md rounded-panels p-2 shadow-card">
            <Pitch
              markers={markers}
              formation={formation}
              selectedId={activeSlotId}
              onSelect={setActiveSlotId}
            />
          </div>
          <div className="panel mx-auto grid max-w-md grid-cols-3 rounded-panels p-4 text-center">
            <div>
              <div className="font-display text-4xl font-bold">
                {filledSlots.length}
                <span className="text-muted-foreground">/11</span>
              </div>
              <div className="font-mono text-[0.65rem] text-muted-foreground">SELECTED</div>
            </div>
            <div>
              <div className="font-display text-4xl font-bold text-gold">{missingSlots.length}</div>
              <div className="font-mono text-[0.65rem] text-muted-foreground">EMPTY SLOTS</div>
            </div>
            <div>
              <div className="font-display text-4xl font-bold">
                {new Set(filledSlots.map((s) => squad[s.id])).size}
              </div>
              <div className="font-mono text-[0.65rem] text-muted-foreground">PLAYERS</div>
            </div>
          </div>
        </div>

        <aside className="space-y-3">
          <div className="panel p-4 space-y-3">
            <div className="flex items-center justify-between mb-3">
              <p className="eyebrow">Choose · {activeSlot?.label ?? "—"}</p>
              {activePlayer && (
                <button
                  onClick={() => clearSlot(activeSlot.id)}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
                >
                  <X size={14} /> Clear
                </button>
              )}
            </div>

            {activePlayer && (
              <div className="p-3 rounded-controls bg-surface border border-border">
                <div className="font-semibold truncate">{activePlayer.name}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {activePlayer.primaryPosition} · {activePlayer.clubs[0] ?? "—"}
                </div>
                <a
                  href={activePlayer.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 text-[0.65rem] text-emerald hover:underline"
                  title={`Source: ${activePlayer.name} on Wikipedia`}
                >
                  View source on Wikipedia
                </a>
              </div>
            )}

            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-muted shrink-0" />
              <input
                ref={searchRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search players…"
                className="flex-1 input"
              />
            </div>

            <div className="flex gap-1 overflow-x-auto pb-1">
              <button
                onClick={() => setPositionFilter("all")}
                aria-pressed={positionFilter === "all"}
                className={`shrink-0 rounded-full border border-border px-3 py-1 font-mono text-[0.65rem] ${positionFilter === "all" ? "border-primary bg-primary text-primary-foreground" : ""} ${TOUCH}`}
              >
                All
              </button>
              {["GK", "CB", "LB", "RB", "CDM", "CM", "CAM", "LW", "RW", "ST"].map((pos) => (
                <button
                  key={pos}
                  onClick={() => setPositionFilter(pos)}
                  aria-pressed={positionFilter === pos}
                  className={`shrink-0 rounded-full border border-border px-3 py-1 font-mono text-[0.65rem] ${positionFilter === pos ? "border-primary bg-primary text-primary-foreground" : ""} ${TOUCH}`}
                >
                  {pos}
                </button>
              ))}
            </div>

            <div className="max-h-[400px] overflow-y-auto space-y-1">
              {filteredPlayers.map((p) => (
                <PlayerCard
                  key={p.id}
                  p={p}
                  active={squad[activeSlotId ?? ""] === p.id}
                  disabled={usedPlayerIds.has(p.id) && squad[activeSlotId ?? ""] !== p.id}
                  onClick={() => pickPlayer(p)}
                />
              ))}
              {filteredPlayers.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-4">
                  No matching players
                </p>
              )}
            </div>
          </div>

          <div className="panel p-4 space-y-3">
            <p className="eyebrow mb-2">Squad status</p>
            <div className="text-xl font-bold tabular-nums">
              {filledSlots.length} <span className="text-muted-foreground">/11</span> selected
            </div>
            {missingSlots.length > 0 && (
              <div className="text-sm text-muted-foreground">
                Missing: {missingSlots.map((s) => SLOT_LABELS[s.id] ?? s.label).join(", ")}
              </div>
            )}
            {validation.errors.length > 0 && (
              <div className="p-3 rounded-controls bg-destructive/10 border border-destructive/30 text-destructive text-sm">
                {validation.errors.map((e) => (
                  <div key={e}>{e}</div>
                ))}
              </div>
            )}
            {isComplete && (
              <div className="p-4 rounded-panels border border-emerald/30 bg-emerald/10 space-y-2">
                <p className="font-display text-xl text-emerald">Squad complete</p>
                <button onClick={copyExport} className="w-full btn btn-primary text-sm">
                  <Copy size={14} className="mr-2" /> Copy squad as text
                </button>
              </div>
            )}
            <button onClick={resetSquad} className={`w-full btn text-sm ${TOUCH}`}>
              <RotateCcw size={14} className="mr-2" /> Reset squad
            </button>
          </div>
        </aside>
      </div>

      {isComplete && (
        <section className="mt-8 panel p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="eyebrow mb-0">Final XI — {formation}</h2>
            <button onClick={copyExport} className="text-xs text-emerald hover:underline">
              <Copy size={14} className="mr-1" /> Copy as text
            </button>
          </div>
          <div className="grid grid-cols-11 gap-2 max-w-5xl mx-auto">
            {slots.map((slot) => {
              const playerId = squad[slot.id];
              const player = players.find((p) => p.id === playerId);
              const number = SHIRT_NUMBERS[formation][slot.id];
              return (
                <div
                  key={slot.id}
                  className="flex flex-col items-center p-2 rounded-controls border border-border bg-surface"
                >
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold/15 font-display text-xl font-bold text-gold mb-1">
                    {number ?? "—"}
                  </div>
                  <div className="truncate text-sm font-semibold">{player?.name ?? "Empty"}</div>
                  <div className="truncate text-[0.6rem] text-muted-foreground">
                    {player?.clubs[0] ?? "—"}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-muted-foreground text-center">
            Data: curated sample from Wikipedia (CC BY-SA 4.0). Each player cites a source URL. See{" "}
            <a href="/docs/data-sources.md" className="text-emerald hover:underline">
              docs/data-sources.md
            </a>
            for attribution. Image export is not available without additional dependencies — use
            "Copy as text" above.
          </p>
        </section>
      )}
    </main>
  );
}

const SLOT_LABELS: Record<string, string> = {
  gk: "GK",
  lb: "LB",
  lcb: "CB",
  rcb: "CB",
  rb: "RB",
  lcm: "CM",
  cdm: "CDM",
  rcm: "CM",
  ldm: "CDM",
  rdm: "CDM",
  lam: "CAM",
  cam: "CAM",
  ram: "CAM",
  lw: "LW",
  st: "ST",
  rw: "RW",
  lwb: "LB",
  rwb: "RB",
  cb: "CB",
  lst: "ST",
  rst: "ST",
};
