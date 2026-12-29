import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { Pitch } from "@/components/Pitch";
import { PanelFrame } from "@/components/panel/PanelFrame";
import { PageHeader } from "@/components/SiteNav";
import { AiCoach } from "@/components/AiCoach";
import { formations, formationNames, type FormationName, type Slot } from "@/lib/formations";
import { getStoredMarkerStyle, saveMarkerStyle, type MarkerStyle } from "@/lib/markerStyle";
import { loadMarkerSize, saveMarkerSize } from "@/lib/markerSizeSetting";
import type { MarkerSize } from "@/lib/markerSizeSetting";

export const Route = createFileRoute("/tactical-lab")({
  head: () => ({
    meta: [
      { title: "Tactical Lab — Half-Space" },
      {
        name: "description",
        content:
          "Interactive tactics board: switch between 4-3-3, 4-2-3-1 and 3-5-2 and drag players into position.",
      },
      { property: "og:title", content: "Tactical Lab — Half-Space" },
      {
        property: "og:description",
        content: "Design your system on a premium interactive football pitch.",
      },
    ],
  }),
  component: TacticalLab,
});

const STORAGE_KEY = "half-space-tactical-lab";

interface StoredState {
  formation: FormationName;
  markers: Slot[];
}

function loadStoredState(): StoredState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.formation && Array.isArray(parsed.markers)) {
      return parsed as StoredState;
    }
    return null;
  } catch {
    return null;
  }
}

function saveState(formation: FormationName, markers: Slot[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ formation, markers }));
  } catch {
    // localStorage may be blocked in private mode; ignore silently.
  }
}

function clearState(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

const clone = (f: FormationName) => formations[f].map((s) => ({ ...s }));

function TacticalLab() {
  const [formation, setFormation] = useState<FormationName>("4-3-3");
  const [markers, setMarkers] = useState<Slot[]>(() => clone("4-3-3"));
  const [selected, setSelected] = useState<string | null>(null);
  const [zones, setZones] = useState(true);
  const [resetNotice, setResetNotice] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [markerShape, setMarkerShape] = useState<MarkerStyle>(getStoredMarkerStyle);
  const [markerSize, setMarkerSize] = useState<MarkerSize>(() => loadMarkerSize());

  useEffect(() => {
    saveMarkerSize(markerSize);
  }, [markerSize]);

  useEffect(() => {
    saveMarkerStyle(markerShape);
  }, [markerShape]);

  useEffect(() => {
    const stored = loadStoredState();
    if (stored) {
      setFormation(stored.formation);
      setMarkers(stored.markers);
    } else {
      const param = new URLSearchParams(window.location.search).get("formation");
      if (param === "4-3-3" || param === "4-2-3-1" || param === "3-5-2") {
        setFormation(param);
        setMarkers(clone(param));
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveState(formation, markers);
  }, [formation, markers, hydrated]);

  const choose = (f: FormationName) => {
    setFormation(f);
    setMarkers(clone(f));
    setSelected(null);
    setResetNotice(true);
    setTimeout(() => setResetNotice(false), 3000);
  };

  const reset = () => {
    clearState();
    setFormation("4-3-3");
    setMarkers(clone("4-3-3"));
    setSelected(null);
    setResetNotice(true);
    setTimeout(() => setResetNotice(false), 3000);
  };

  const sel = markers.find((m) => m.id === selected);
  const counts = formation.split("-");

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-6xl px-5 pb-20 pt-32 focus:outline-none"
    >
      <PageHeader eyebrow="01 · Analysis" title="Tactical Lab">
        Pick a shape, then drag any marker to reposition it. Tap a player to inspect their slot.
      </PageHeader>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px] items-start">
        <div className="relative aspect-[74/111] w-full max-w-3xl">
          <PanelFrame>
            <Pitch
              markers={markers}
              formation={formation}
              selectedId={selected}
              onSelect={setSelected}
              showZones={zones}
              shape={markerShape}
              onMove={(id, x, y) =>
                setMarkers((ms) => ms.map((m) => (m.id === id ? { ...m, x, y } : m)))
              }
            />
          </PanelFrame>
        </div>

        <aside className="space-y-4">
          <div className="panel rounded-panels p-4">
            <p className="eyebrow mb-3">Formation</p>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Formation">
              {formationNames.map((f) => (
                <button
                  key={f}
                  role="radio"
                  aria-checked={formation === f}
                  onClick={() => choose(f)}
                  className="rounded-controls border border-border py-2.5 font-mono text-sm font-bold small-caps transition-colors hover:border-accent/50 aria-checked:border-accent aria-checked:bg-accent aria-checked:text-background aria-checked:ring-2 aria-checked:ring-accent"
                >
                  {f}
                </button>
              ))}
            </div>
            {resetNotice && (
              <p className="mt-3 text-xs text-muted-foreground">
                Positions reset on formation change.
              </p>
            )}
            <div className="mt-4 flex gap-2">
              <button
                onClick={reset}
                className="flex-1 rounded-controls border border-border py-2 text-sm text-muted-foreground hover:text-text"
              >
                <RotateCcw size={14} /> Reset
              </button>
              <button
                onClick={() => setZones((z) => !z)}
                aria-pressed={zones}
                className="flex-1 rounded-controls border border-border py-2 text-sm text-muted-foreground hover:text-text aria-pressed:border-accent aria-pressed:text-accent"
              >
                Zones {zones ? "on" : "off"}
              </button>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMarkerShape((s) => (s === "shirt" ? "circle" : "shirt"))}
                aria-pressed={markerShape === "shirt"}
                className="flex-1 rounded-controls border border-border py-2 text-xs text-muted-foreground hover:text-text"
              >
                Markers: {markerShape === "shirt" ? "Shirt" : "Circle"}
              </button>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Marker size:</span>
              <div className="flex flex-1 gap-1" role="group" aria-label="Marker size">
                {(["small", "medium", "large"] as MarkerSize[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setMarkerSize(s)}
                    aria-pressed={markerSize === s}
                    className={`flex-1 rounded-controls border py-1 text-xs ${
                      markerSize === s
                        ? "bg-accent text-background border-accent"
                        : "border-border text-muted-foreground hover:text-text"
                    }`}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="panel rounded-panels p-4">
            <p className="eyebrow mb-3">Shape</p>
            <div className="flex items-end gap-3">
              {["DEF", "MID", "ATT"].map((l, i) => (
                <div key={l} className="flex-1 text-center">
                  <div className="font-display text-5xl font-bold">
                    {l === "MID" && counts.length === 4
                      ? Number(counts[1]) + Number(counts[2])
                      : counts[i === 2 ? counts.length - 1 : i]}
                  </div>
                  <div className="font-mono text-[0.65rem] text-muted-foreground">{l}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel rounded-panels p-4" aria-live="polite">
            <p className="eyebrow mb-2">Selected</p>
            {sel ? (
              <div>
                <div className="font-display text-3xl font-bold">{sel.label}</div>
                <div className="mt-1 font-mono text-xs text-muted-foreground">
                  x {sel.x.toFixed(0)}% · depth {sel.y.toFixed(0)}% · {sel.position}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Tap a marker on the pitch.</p>
            )}
          </div>
        </aside>
      </div>
      <AiCoach
        onApply={(a) => {
          setFormation(a.formation);
          const pos = new Map(a.positions.map((p) => [p.id, p]));
          setMarkers(
            clone(a.formation).map((s) => {
              const p = pos.get(s.id);
              return p ? { ...s, x: p.x, y: p.y } : s;
            }),
          );
          setSelected(null);
          setResetNotice(true);
          setTimeout(() => setResetNotice(false), 3000);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </main>
  );
}
