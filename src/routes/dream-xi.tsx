import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { Pitch } from "@/components/Pitch";
import { PageHeader, SampleBadge } from "@/components/SiteNav";
import {
  formations,
  formationNames,
  type FormationName,
  players,
  type Player,
} from "@/lib/football-data";

export const Route = createFileRoute("/dream-xi")({
  head: () => ({
    meta: [
      { title: "Dream XI — Half-Space" },
      {
        name: "description",
        content: "Assemble your ultimate starting eleven position by position.",
      },
      { property: "og:title", content: "Dream XI — Half-Space" },
      {
        property: "og:description",
        content: "Pick a formation, fill every slot and rate your squad.",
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
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="group glass relative flex w-full items-center gap-3 rounded-controls p-3 text-left transition-all hover:border-primary/50 disabled:opacity-35 data-[active=true]:border-primary data-[active=true]:ring-2 data-[active=true]:ring-emerald"
      data-active={active}
    >
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold/15 font-display text-2xl font-bold text-gold">
        {p.rating}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold">{p.name}</div>
        <div className="truncate text-xs text-muted-foreground">
          {p.role} · {p.club}
        </div>
      </div>
      <span className="font-mono text-[0.65rem] text-muted-foreground">{p.position}</span>
    </button>
  );
}

function DreamXI() {
  const [formation, setFormation] = useState<FormationName>("4-3-3");
  const [squad, setSquad] = useState<Record<string, string>>({});
  const slots = formations[formation];
  const [active, setActive] = useState<string>(slots[0]!.id);

  const slot = slots.find((s) => s.id === active) ?? slots[0]!;
  const used = new Set(Object.values(squad));
  const byId = (id?: string) => players.find((p) => p.id === id);
  const filled = slots.filter((s) => squad[s.id]);
  const avg = filled.length
    ? Math.round(filled.reduce((a, s) => a + (byId(squad[s.id])?.rating ?? 0), 0) / filled.length)
    : 0;
  const options = useMemo(
    () => players.filter((p) => p.position === slot.position),
    [slot.position],
  );

  const pick = (p: Player) => {
    setSquad((s) => ({ ...s, [slot.id]: p.id }));
    const next = slots.find((s) => s.id !== slot.id && !squad[s.id]);
    if (next) setActive(next.id);
  };
  const changeFormation = (f: FormationName) => {
    setFormation(f);
    setSquad({});
    setActive(formations[f][0]!.id);
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-6xl px-5 pb-20 pt-32 focus:outline-none"
    >
      <PageHeader eyebrow="02 · Squad builder" title="Dream XI">
        1. Choose a formation. 2. Tap a position on the pitch. 3. Pick a player from the list.
      </PageHeader>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        {formationNames.map((f) => (
          <button
            key={f}
            onClick={() => changeFormation(f)}
            aria-pressed={formation === f}
            className="rounded-full border border-border px-4 py-1.5 font-mono text-sm aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {f}
          </button>
        ))}
        <SampleBadge />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <div className="glass mx-auto aspect-[74/111] w-full max-w-md rounded-panels p-2 shadow-card">
            <Pitch
              markers={slots.map((s) => ({
                ...s,
                name: byId(squad[s.id])?.name,
                highlight: !!squad[s.id],
              }))}
              selectedId={active}
              onSelect={setActive}
            />
          </div>
          <div className="glass mx-auto grid max-w-md grid-cols-3 rounded-panels p-4 text-center">
            <div>
              <div className="font-display text-4xl font-bold">
                {filled.length}
                <span className="text-muted-foreground">/11</span>
              </div>
              <div className="font-mono text-[0.65rem] text-muted-foreground">SELECTED</div>
            </div>
            <div>
              <div className="font-display text-4xl font-bold text-gold">{avg || "—"}</div>
              <div className="font-mono text-[0.65rem] text-muted-foreground">AVG RATING</div>
            </div>
            <div>
              <div className="font-display text-4xl font-bold">
                {new Set(filled.map((s) => byId(squad[s.id])?.club)).size}
              </div>
              <div className="font-mono text-[0.65rem] text-muted-foreground">CLUBS</div>
            </div>
          </div>
        </div>

        <aside className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="eyebrow">Choose · {slot.label}</p>
            {squad[slot.id] && (
              <button
                onClick={() => setSquad(({ [slot.id]: _, ...rest }) => rest)}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
              >
                <X size={14} /> Clear slot
              </button>
            )}
          </div>
          {options.map((p) => (
            <PlayerCard
              key={p.id}
              p={p}
              active={squad[slot.id] === p.id}
              disabled={used.has(p.id) && squad[slot.id] !== p.id}
              onClick={() => pick(p)}
            />
          ))}
          {filled.length === 11 && (
            <div className="fade-up rounded-panels border border-emerald/30 bg-emerald/10 p-4 text-center font-display text-2xl uppercase text-emerald">
              Squad complete
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
