import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { exampleScenario } from "@/lib/scenario/example";
import type { Scenario } from "@/lib/scenario/schema";
import { Editor } from "@/components/board/Editor";
import { ReplayBoard } from "@/components/board/ReplayBoard";

export const Route = createFileRoute("/board")({
  component: Board,
});

function Board() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [time, setTime] = useState(0);
  const [teamColours, setTeamColours] = useState<Record<"A" | "B", string>>({
    A: "#E5432D",
    B: "#4DA3FF",
  });
  const [teamNames, setTeamNames] = useState({ A: "Team A", B: "Team B" });
  const [teamSizes, setTeamSizes] = useState({ A: 2, B: 2 });
  const [pitchSize, setPitchSize] = useState({ length: 40, width: 30 });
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

  const scenario: Scenario = {
    ...exampleScenario,
    pitch: pitchSize,
    teams: exampleScenario.teams.map((t) => ({
      ...t,
      name: teamNames[t.id as "A" | "B"],
      colour: teamColours[t.id as "A" | "B"],
    })),
    players: [
      ...Array.from({ length: teamSizes.A }, (_, i) => ({
        id: `a${i + 1}`,
        team: "A",
        label: `${i + 1}`,
        number: i + 1,
        role: (i === 0 ? "FWD" : "MID") as "FWD" | "MID",
      })),
      ...Array.from({ length: teamSizes.B }, (_, i) => ({
        id: `b${i + 1}`,
        team: "B",
        label: `${i + 1}`,
        number: i + 1,
        role: (i === 0 ? "DEF" : "MID") as "DEF" | "MID",
      })),
    ],
    keyframes: exampleScenario.keyframes.map((kf) => ({
      ...kf,
      players: kf.players.filter(
        (p) =>
          (p.id.startsWith("a") && parseInt(p.id.slice(1), 10) <= teamSizes.A) ||
          (p.id.startsWith("b") && parseInt(p.id.slice(1), 10) <= teamSizes.B),
      ),
    })),
  };

  const maxT = scenario.keyframes[scenario.keyframes.length - 1].t;

  return (
    <main id="main-content" tabIndex={-1} className="p-6">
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
          scenario={scenario}
          teamColours={teamColours}
          setTeamColours={setTeamColours}
          teamNames={teamNames}
          setTeamNames={setTeamNames}
          teamSizes={teamSizes}
          setTeamSizes={setTeamSizes}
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
