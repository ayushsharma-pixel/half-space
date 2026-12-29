import { useContext, useRef, useEffect, useState } from "react";
import { sampleScenario } from "@/lib/scenario/sample";
import { addPlayer, removePlayer } from "@/lib/scenario/edit";
import { getStoredMarkerStyle, saveMarkerStyle, type MarkerStyle } from "@/lib/markerStyle";
import type { Scenario } from "@/lib/scenario/schema";
import { MAX_TEAM_SIZE_OPEN } from "@/lib/scenario/constants";
import { DEFAULT_TILT, tiltContainerTransform, tiltMarkerCounterTransform } from "@/lib/explainer";
import { Marker, markerNumberColour } from "@/components/pitch/Marker";
import { Goals } from "@/components/pitch/Goals";
import { Backdrop } from "@/components/Backdrop";
import { GOAL_VIEWBOX_MARGIN } from "@/lib/pitch/goals";
import { Stage } from "@/components/board/Stage";
import { PlaybackBar } from "@/components/board/PlaybackBar";
import { PanelFrame } from "@/components/panel/PanelFrame";
import { MarkerScaleContext } from "@/lib/markerScaleContext";
import { PitchMarkings } from "@/lib/pitch/markings";
import { pitchStrokeWidth, PITCH_FILL } from "@/lib/pitch/markingsStyle";
import { pxPerUnit } from "@/lib/stageScale";
import { loadMarkerSize, saveMarkerSize } from "@/lib/markerSizeSetting";
import type { MarkerSize } from "@/lib/markerSizeSetting";
import { markerSizeMultiplier, ballDiameter } from "@/lib/markerSize";

const COLOUR_SWATCHES = [
  "#E5432D",
  "#4DA3FF",
  "#22C55E",
  "#F59E0B",
  "#A855F7",
  "#EC4899",
  "#06B6D4",
  "#84CC16",
] as const;

const PITCH_PRESETS = [
  { name: "Mini", length: 40, width: 30 },
  { name: "Small-sided", length: 60, width: 40 },
] as const;

interface ReplayBoardProps {
  scenario: Scenario;
  teamColours: Record<"A" | "B", string>;
  setTeamColours: (u: (c: Record<"A" | "B", string>) => Record<"A" | "B", string>) => void;
  teamNames: { A: string; B: string };
  setTeamNames: (u: (n: { A: string; B: string }) => { A: string; B: string }) => void;
  onScenarioChange: (scenario: Scenario) => void;
  pitchSize: { length: number; width: number };
  setPitchSize: (p: { length: number; width: number }) => void;
  playing: boolean;
  setPlaying: (value: boolean | ((prev: boolean) => boolean)) => void;
  speed: number;
  setSpeed: (s: number) => void;
  time: number;
  setTime: (value: number | ((prev: number) => number)) => void;
  trailEnabled: boolean;
  setTrailEnabled: (b: boolean) => void;
  reducedMotion: boolean;
  maxT: number;
  tilt: boolean;
  onToggleTilt: () => void;
}

export function ReplayBoard({
  scenario,
  teamColours,
  setTeamColours,
  teamNames,
  setTeamNames,
  onScenarioChange,
  pitchSize,
  setPitchSize,
  playing,
  setPlaying,
  speed,
  setSpeed,
  time,
  setTime,
  trailEnabled,
  setTrailEnabled,
  reducedMotion,
  maxT,
  tilt,
  onToggleTilt,
}: ReplayBoardProps) {
  const raf = useRef<number | null>(null);
  const last = useRef<number | null>(null);
  const trailRef = useRef<Map<string, { x: number; y: number; t: number }[]>>(new Map());
  const [pendingRemoval, setPendingRemoval] = useState<string | null>(null);
  const [markerShape, setMarkerShape] = useState<MarkerStyle>(getStoredMarkerStyle);
  const [markerSize, setMarkerSize] = useState<MarkerSize>(() => loadMarkerSize());

  useEffect(() => {
    saveMarkerSize(markerSize);
  }, [markerSize]);
  const [frontId, setFrontId] = useState<string | null>(null);
  const [loop, setLoop] = useState(false);

  useEffect(() => {
    saveMarkerStyle(markerShape);
  }, [markerShape]);

  const sample = sampleScenario(scenario, time);
  const M = GOAL_VIEWBOX_MARGIN;
  const scaleCtx = useContext(MarkerScaleContext);
  const replayScale = scaleCtx?.scale ?? 1;
  const replayStrokeWidth = pitchStrokeWidth(replayScale);
  const markerMult = markerSizeMultiplier(markerSize);
  const replayStageWidth = replayScale > 0 ? replayScale * (scenario.pitch.length + 2 * M) : 0;
  const replayBallR =
    replayScale > 0 ? ballDiameter(replayStageWidth, markerMult) / (2 * replayScale) : 0.6;
  const replayPpu = pxPerUnit(replayStageWidth, scenario.pitch.length + 2 * M);

  const teamCount = (teamId: "A" | "B") => scenario.players.filter((p) => p.team === teamId).length;

  const handleTeamSizeChange = (teamId: "A" | "B", delta: number) => {
    const count = teamCount(teamId);
    if (delta > 0) {
      if (count >= MAX_TEAM_SIZE_OPEN) return;
      const res = addPlayer(scenario, teamId);
      if ("error" in res) return;
      onScenarioChange(res.scenario);
      return;
    }
    if (count <= 1) return;
    const target = scenario.players
      .filter((p) => p.team === teamId)
      .reduce((max, p) => (p.number > max.number ? p : max));
    const res = removePlayer(scenario, target.id);
    if ("error" in res) return;
    if (res.distinctMovement) {
      setPendingRemoval(target.id);
      return;
    }
    onScenarioChange(res.scenario);
  };

  const pendingPlayer = pendingRemoval
    ? scenario.players.find((p) => p.id === pendingRemoval)
    : null;

  useEffect(() => {
    if (!playing || reducedMotion) return;
    const loopFn = (now: number) => {
      if (last.current == null) last.current = now;
      const dt = (now - last.current) / 1000;
      last.current = now;
      setTime((t) => {
        const nt = t + dt * speed;
        if (nt >= maxT) {
          if (loop) {
            return 0;
          }
          setPlaying(false);
          return maxT;
        }
        return nt;
      });
      raf.current = requestAnimationFrame(loopFn);
    };
    raf.current = requestAnimationFrame(loopFn);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      last.current = null;
    };
  }, [playing, speed, maxT, reducedMotion, setTime, setPlaying, loop]);

  useEffect(() => {
    if (!trailEnabled || reducedMotion) {
      trailRef.current.clear();
      return;
    }
    for (const p of sample.players) {
      const arr = trailRef.current.get(p.id) ?? [];
      arr.push({ x: p.x, y: p.y, t: time });
      const cutoff = time - 2;
      trailRef.current.set(
        p.id,
        arr.filter((pt) => pt.t >= cutoff),
      );
    }
  }, [sample.players, time, trailEnabled, reducedMotion]);

  const handleColourChange = (teamId: "A" | "B", colour: string) => {
    setTeamColours((c) => ({ ...c, [teamId]: colour }));
  };

  const handleTeamNameChange = (teamId: "A" | "B", name: string) => {
    setTeamNames((n) => ({ ...n, [teamId]: name.slice(0, 20) }));
  };

  const handlePitchChange = (preset: { name: string; length: number; width: number }) => {
    setPitchSize({ length: preset.length, width: preset.width });
    setTime(0);
    setPlaying(false);
  };

  const orderedPlayers = [...sample.players].sort((a, b) => {
    if (a.id === frontId) return 1;
    if (b.id === frontId) return -1;
    return 0;
  });

  return (
    <div className="space-y-3">
      <PanelFrame>
        <Stage
          viewBox={{
            x: -M,
            y: -M,
            width: scenario.pitch.length + 2 * M,
            height: scenario.pitch.width + 2 * M,
          }}
          markerMultiplier={markerMult}
        >
          <div
            className="w-full"
            style={{
              transform: tiltContainerTransform(
                tilt ? DEFAULT_TILT : { ...DEFAULT_TILT, enabled: false },
              ),
              transformOrigin: "center",
            }}
          >
            <svg
              viewBox={`-${M} -${M} ${scenario.pitch.length + 2 * M} ${scenario.pitch.width + 2 * M}`}
              className="h-full w-full border border-border"
              role="group"
              aria-label="Tactical pitch showing 2v2 give-and-go scenario"
            >
              <Backdrop
                length={scenario.pitch.length}
                width={scenario.pitch.width}
                orient="horizontal"
                margin={M}
              />
              <rect
                x={0}
                y={0}
                width={scenario.pitch.length}
                height={scenario.pitch.width}
                fill={PITCH_FILL}
              />
              <PitchMarkings
                length={scenario.pitch.length}
                width={scenario.pitch.width}
                strokeWidth={replayStrokeWidth}
                pxPerUnit={replayPpu}
              />
              {trailEnabled && !reducedMotion && (
                <g strokeWidth={0.4} opacity={0.3}>
                  {Array.from(trailRef.current.entries()).map(([id, points]) => {
                    const player = scenario.players.find((pl) => pl.id === id);
                    const team = scenario.teams.find((t) => t.id === player?.team);
                    const colour = team ? teamColours[team.id as "A" | "B"] : "#fff";
                    if (points.length < 2) return null;
                    return (
                      <polyline
                        key={id}
                        points={points.map((pt) => `${pt.x},${pt.y}`).join(" ")}
                        fill="none"
                        stroke={colour}
                      />
                    );
                  })}
                </g>
              )}
              {orderedPlayers.map((p) => {
                const player = scenario.players.find((pl) => pl.id === p.id);
                const team = scenario.teams.find((t) => t.id === player?.team);
                const teamId = (team?.id as "A" | "B") ?? "A";
                const colour = team ? teamColours[teamId] : "#fff";
                const textColour = markerNumberColour(colour);
                return (
                  <g
                    key={p.id}
                    style={{
                      transform: tiltMarkerCounterTransform(
                        tilt ? DEFAULT_TILT : { ...DEFAULT_TILT, enabled: false },
                      ),
                    }}
                  >
                    <Marker
                      x={p.x}
                      y={p.y}
                      teamId={teamId}
                      teamColour={colour}
                      textColour={textColour}
                      number={player?.number ?? player?.label ?? p.id}
                      shape={markerShape}
                      facing={p.facing}
                      onPointerEnter={() => setFrontId(p.id)}
                      onPointerLeave={() => setFrontId((f) => (f === p.id ? null : f))}
                      onFocus={() => setFrontId(p.id)}
                      onBlur={() => setFrontId((f) => (f === p.id ? null : f))}
                    />
                  </g>
                );
              })}
              <circle cx={sample.ball.x} cy={sample.ball.y} r={replayBallR} fill="#f2efe8" />
              <Goals
                length={scenario.pitch.length}
                width={scenario.pitch.width}
                orient="horizontal"
                pxPerUnit={replayPpu}
              />
            </svg>
          </div>
        </Stage>
      </PanelFrame>

      <PlaybackBar
        playing={playing}
        setPlaying={setPlaying}
        speed={speed}
        setSpeed={setSpeed}
        time={time}
        setTime={setTime}
        maxT={maxT}
        onRestart={() => {
          setPlaying(false);
          setTime(0);
        }}
        onToggleTilt={onToggleTilt}
        onToggleLoop={() => setLoop((l) => !l)}
        tilt={tilt}
        loop={loop}
      />

      <details className="panel border border-border rounded-panels">
        <summary className="cursor-pointer p-3 text-sm font-medium">Settings</summary>
        <div className="space-y-3 p-3">
          <details>
            <summary className="cursor-pointer text-sm font-medium">Teams</summary>
            <div className="mt-2 flex flex-wrap gap-4">
              {scenario.teams.map((team) => (
                <fieldset
                  key={team.id}
                  className="panel flex flex-col gap-2 border border-border rounded-panels p-3 min-w-[200px]"
                >
                  <legend className="text-sm font-medium">{team.name}</legend>
                  <div className="flex items-center gap-2">
                    <label className="text-sm">Name:</label>
                    <input
                      type="text"
                      value={teamNames[team.id as "A" | "B"]}
                      onChange={(e) => handleTeamNameChange(team.id as "A" | "B", e.target.value)}
                      maxLength={20}
                      className="flex-1 border border-border rounded-controls bg-surface px-2 py-1 text-sm text-text focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-sm">Size:</label>
                    <button
                      onClick={() => handleTeamSizeChange(team.id as "A" | "B", -1)}
                      disabled={teamCount(team.id as "A" | "B") <= 1}
                      aria-label={`Decrease ${team.name} players`}
                      className="px-2 py-1 border border-border rounded-controls bg-surface text-sm text-text disabled:opacity-50"
                    >
                      −
                    </button>
                    <span className="w-8 text-center" aria-live="polite">
                      {teamCount(team.id as "A" | "B")}
                    </span>
                    <button
                      onClick={() => handleTeamSizeChange(team.id as "A" | "B", 1)}
                      disabled={teamCount(team.id as "A" | "B") >= MAX_TEAM_SIZE_OPEN}
                      aria-label={`Increase ${team.name} players`}
                      className="px-2 py-1 border border-border rounded-controls bg-surface text-sm text-text disabled:opacity-50"
                    >
                      +
                    </button>
                    {teamCount(team.id as "A" | "B") <= 1 && (
                      <span className="text-xs text-muted-foreground">Minimum 1</span>
                    )}
                    {teamCount(team.id as "A" | "B") >= MAX_TEAM_SIZE_OPEN && (
                      <span className="text-xs text-muted-foreground">
                        Maximum {MAX_TEAM_SIZE_OPEN}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-sm">Colour:</label>
                    <div className="flex gap-1" role="group" aria-label={`${team.name} colour`}>
                      {COLOUR_SWATCHES.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => handleColourChange(team.id as "A" | "B", c)}
                          style={{
                            backgroundColor: c,
                            width: 24,
                            height: 24,
                            borderRadius: 2,
                            border: "1px solid var(--border)",
                          }}
                          className={
                            teamColours[team.id as "A" | "B"] === c
                              ? "outline-2 outline-accent outline-offset-2"
                              : ""
                          }
                          aria-pressed={teamColours[team.id as "A" | "B"] === c}
                          aria-label={`${team.name} colour ${c}`}
                        />
                      ))}
                    </div>
                  </div>
                </fieldset>
              ))}
            </div>
          </details>
          <details>
            <summary className="cursor-pointer text-sm font-medium">Pitch</summary>
            <div className="mt-2 flex flex-wrap gap-4">
              <fieldset className="flex items-center gap-2 border rounded p-2">
                <legend className="text-sm font-medium">Pitch preset</legend>
                {PITCH_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handlePitchChange(preset)}
                    className={`px-3 py-1 text-sm rounded-controls border border-border bg-surface text-text ${
                      pitchSize.length === preset.length
                        ? "bg-accent text-background border-accent"
                        : ""
                    }`}
                  >
                    {preset.name} ({preset.length}×{preset.width})
                  </button>
                ))}
              </fieldset>
              <fieldset className="flex items-center gap-2 border rounded p-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={trailEnabled}
                    onChange={(e) => setTrailEnabled(e.target.checked)}
                    disabled={reducedMotion}
                  />
                  <span className="text-sm">Show trails</span>
                  {reducedMotion && (
                    <span className="text-xs text-muted-foreground">(off in reduced motion)</span>
                  )}
                </label>
              </fieldset>
              <fieldset className="flex items-center gap-2 border rounded p-2">
                <span className="text-sm">Markers:</span>
                <div className="flex" role="group" aria-label="Marker style">
                  <button
                    type="button"
                    onClick={() => setMarkerShape("shirt")}
                    aria-pressed={markerShape === "shirt"}
                    className={`px-2 py-1 text-xs border rounded-l-controls ${markerShape === "shirt" ? "bg-accent text-background border-accent" : "bg-surface text-text border-border"}`}
                  >
                    Shirt
                  </button>
                  <button
                    type="button"
                    onClick={() => setMarkerShape("circle")}
                    aria-pressed={markerShape === "circle"}
                    className={`px-2 py-1 text-xs border rounded-r-controls ${markerShape === "circle" ? "bg-accent text-background border-accent" : "bg-surface text-text border-border"}`}
                  >
                    Circle markers
                  </button>
                </div>
              </fieldset>
              <fieldset className="flex items-center gap-2 border rounded p-2">
                <span className="text-sm">Marker size:</span>
                <div className="flex" role="group" aria-label="Marker size">
                  {(["small", "medium", "large"] as MarkerSize[]).map((s, i) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setMarkerSize(s)}
                      aria-pressed={markerSize === s}
                      className={`px-2 py-1 text-xs border ${
                        i === 0 ? "rounded-l-controls" : i === 2 ? "rounded-r-controls" : ""
                      } ${
                        markerSize === s
                          ? "bg-accent text-background border-accent"
                          : "bg-surface text-text border-border"
                      }`}
                    >
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          </details>
        </div>
      </details>

      <div className="mt-4 flex gap-4 text-sm" role="img" aria-label="Team legend">
        {scenario.teams.map((team) => {
          const teamId = team.id as "A" | "B";
          const colour = teamColours[teamId];
          const textColour = markerNumberColour(colour);
          return (
            <span key={team.id} className="flex items-center gap-2">
              <Marker
                x={0}
                y={0}
                teamId={teamId}
                teamColour={colour}
                textColour={textColour}
                number=""
                shape={markerShape}
                facing={0}
              />
              {teamNames[teamId]}
            </span>
          );
        })}
      </div>

      {pendingRemoval && pendingPlayer && (
        <div className="mt-4 p-3 border border-accent/30 bg-accent/10 rounded text-sm text-accent space-y-2">
          <div>
            Remove {pendingPlayer.label ?? "this"} player? Their movement across keyframes is
            distinct. This deletes them from every keyframe.
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                const res = removePlayer(scenario, pendingRemoval);
                if (!("error" in res)) onScenarioChange(res.scenario);
                setPendingRemoval(null);
              }}
              className="bg-accent text-background px-3 py-1 rounded-controls text-sm"
            >
              Confirm remove
            </button>
            <button
              onClick={() => setPendingRemoval(null)}
              className="border border-border rounded-controls px-3 py-1 text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="panel mt-4 p-3 border border-border rounded-panels">
        <h3 className="font-medium mb-2">Speed limits in force</h3>
        <ul className="text-sm space-y-1">
          {scenario.players.map((pl) => {
            const team = scenario.teams.find((t) => t.id === pl.team);
            const colour = team ? teamColours[team.id as "A" | "B"] : "#fff";
            const limits = scenario.speedLimits?.[pl.id] ?? { amber: 7.5, red: 9.5 };
            return (
              <li key={pl.id} className="flex items-center gap-2" style={{ color: colour }}>
                <span style={{ fontSize: "1.2em" }}>\u25CF</span>
                <span>
                  Player {pl.number} ({pl.role ?? "general"}): amber {limits.amber} m/s, red{" "}
                  {limits.red} m/s
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {sample.violations.length > 0 && (
        <div
          className="mt-4 p-3 border border-accent/30 bg-accent/10 rounded"
          role="alert"
          aria-live="polite"
        >
          <h3 className="font-medium text-accent mb-2 flex items-center gap-1">
            <span>\u26A0\uFE0F</span> Speed violations
          </h3>
          <ul className="text-sm space-y-1">
            {sample.violations.map((v, i) => (
              <li key={i} className="flex items-center gap-1">
                <span>\u26A0\uFE0F</span>
                <span>{v}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
