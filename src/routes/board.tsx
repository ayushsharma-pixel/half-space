import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { exampleScenario } from "@/lib/scenario/example";
import { loadSavedScenario } from "@/lib/scenario/persistence";
import type { Scenario } from "@/lib/scenario/schema";
import { Editor } from "@/components/board/Editor";
import { ReplayBoard } from "@/components/board/ReplayBoard";

export const Route = createFileRoute("/board")({
  component: Board,
});

export function Board() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [time, setTime] = useState(0);
  const [teamColours, setTeamColours] = useState<Record<"A" | "B", string>>({
    A: "#E5432D",
    B: "#4DA3FF",
  });
  const [teamNames, setTeamNames] = useState({ A: "Team A", B: "Team B" });
  const [scenario, setScenario] = useState<Scenario>(() => loadSavedScenario() ?? exampleScenario);
  const [pitchSize, setPitchSize] = useState<{ length: number; width: number }>(
    () => scenario.pitch,
  );
  const [trailEnabled, setTrailEnabled] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [tilt, setTilt] = useState(false);
  const [mode, setMode] = useState<"Replay" | "Edit">(() => {
    if (typeof window === "undefined") return "Replay";
    try {
      const v = localStorage.getItem("half-space-editor-mode-v1");
      return v === "Edit" ? "Edit" : "Replay";
    } catch {
      return "Replay";
    }
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem("half-space-editor-mode-v1", mode);
    } catch {
      // best effort
    }
  }, [mode]);

  const viewScenario: Scenario = useMemo(
    () => ({
      ...scenario,
      pitch: pitchSize,
      teams: scenario.teams.map((t) => ({
        ...t,
        name: teamNames[t.id as "A" | "B"] ?? t.name,
        colour: teamColours[t.id as "A" | "B"] ?? t.colour,
      })),
    }),
    [scenario, pitchSize, teamColours, teamNames],
  );

  const handleScenarioChange = (next: Scenario) => {
    setScenario((prev) => ({ ...prev, players: next.players }));
  };

  const maxT = viewScenario.keyframes[viewScenario.keyframes.length - 1].t;

  return (
    <main id="main-content" tabIndex={-1} className="p-6 pt-20">
      <h1 className="text-2xl font-bold">Board</h1>
      <p className="text-sm text-muted-foreground">Illustrative example</p>

      <div className="mb-4 flex items-center gap-2">
        <button
          onClick={() => setMode("Replay")}
          aria-pressed={mode !== "Edit"}
          className="px-3 py-1 border border-border rounded-controls text-sm text-text hover:text-text hover:bg-surface"
        >
          Replay
        </button>
        <button
          onClick={() => setMode("Edit")}
          aria-pressed={mode === "Edit"}
          className={`px-3 py-1 border border-border rounded-controls text-sm ${mode === "Edit" ? "bg-accent text-background border-accent" : "text-text"}`}
        >
          Edit
        </button>
        <span className="ml-4 text-xs text-muted-foreground" aria-live="polite">
          {mode === "Edit" ? "Edit mode" : "Replay mode"}
        </span>
      </div>

      {mode === "Edit" ? (
        <Editor mode={mode} onModeChange={setMode} />
      ) : (
        <ReplayBoard
          scenario={viewScenario}
          teamColours={teamColours}
          setTeamColours={setTeamColours}
          teamNames={teamNames}
          setTeamNames={setTeamNames}
          onScenarioChange={handleScenarioChange}
          pitchSize={pitchSize}
          setPitchSize={setPitchSize}
          playing={playing}
          setPlaying={setPlaying}
          speed={speed}
          setSpeed={setSpeed}
          time={time}
          setTime={setTime}
          trailEnabled={trailEnabled}
          setTrailEnabled={setTrailEnabled}
          reducedMotion={reducedMotion}
          maxT={maxT}
          tilt={tilt}
          onToggleTilt={() => setTilt((t) => !t)}
        />
      )}
    </main>
  );
}
