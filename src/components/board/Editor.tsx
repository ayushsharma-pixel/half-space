import { useEffect, useMemo, useRef, useState } from "react";
import { exampleScenario } from "@/lib/scenario/example";
import { sampleScenario } from "@/lib/scenario/sample";
import { usePitchDrag } from "@/lib/usePitchDrag";
import { useStageSize } from "@/lib/useStageSize";
import { Marker, markerNumberColour } from "@/components/pitch/Marker";
import { getStoredMarkerStyle, saveMarkerStyle, type MarkerStyle } from "@/lib/markerStyle";
import { loadMarkerSize, saveMarkerSize } from "@/lib/markerSizeSetting";
import type { MarkerSize } from "@/lib/markerSizeSetting";
import { markerDiameter, markerSizeMultiplier, ballDiameter } from "@/lib/markerSize";
import { Goals } from "@/components/pitch/Goals";
import { Backdrop } from "@/components/Backdrop";
import { GOAL_VIEWBOX_MARGIN } from "@/lib/pitch/goals";
import { loadSavedScenario, saveScenario } from "@/lib/scenario/persistence";
import type { Scenario } from "@/lib/scenario/schema";
import {
  addKeyframe,
  addPlayer,
  createHistory,
  deleteKeyframe,
  dragEntity,
  duplicateKeyframe,
  exportScenario,
  historyPush,
  historyRedo,
  historyUndo,
  importScenario,
  removePlayer,
  setCaption,
  setHighlight,
  setKeyframeTime,
  setTag,
  type History,
} from "@/lib/scenario/edit";
import { MAX_TEAM_SIZE_OPEN } from "@/lib/scenario/constants";

const STEP = 0.5;
const SHIFT_STEP = 2;

function newMiniScenario(): Scenario {
  return {
    version: 2,
    title: "New scenario",
    pitch: { length: 40, width: 30 },
    teams: [
      { id: "A", name: "Team A", colour: "#E5432D", attacks: "right" },
      { id: "B", name: "Team B", colour: "#4DA3FF", attacks: "left" },
    ],
    players: [
      { id: "a1", team: "A", label: "1", number: 1, role: "FWD" },
      { id: "a2", team: "A", label: "2", number: 2, role: "MID" },
      { id: "b1", team: "B", label: "1", number: 1, role: "DEF" },
      { id: "b2", team: "B", label: "2", number: 2, role: "DEF" },
    ],
    keyframes: [
      {
        t: 0,
        players: [
          { id: "a1", x: 10, y: 10 },
          { id: "a2", x: 12, y: 12 },
          { id: "b1", x: 20, y: 10 },
          { id: "b2", x: 22, y: 12 },
        ],
        ball: { x: 10, y: 10 },
      },
      {
        t: 1,
        players: [
          { id: "a1", x: 16, y: 9 },
          { id: "a2", x: 14, y: 13 },
          { id: "b1", x: 18, y: 10 },
          { id: "b2", x: 21, y: 12 },
        ],
        ball: { x: 18, y: 10 },
      },
    ],
  };
}

interface EditorProps {
  mode: "Replay" | "Edit";
  onModeChange: (mode: "Replay" | "Edit") => void;
}

export function Editor({ mode, onModeChange }: EditorProps) {
  const [scenario, setScenario] = useState<Scenario>(() => loadSavedScenario() ?? exampleScenario);
  const [history, setHistory] = useState<History>(createHistory(scenario));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [time, setTime] = useState(0);
  const [announce, setAnnounce] = useState("");
  const [confirm, setConfirm] = useState<"reset" | "new" | null>(null);
  const [pendingRemoval, setPendingRemoval] = useState<{
    playerId: string;
    teamId: "A" | "B";
  } | null>(null);
  const [timeInput, setTimeInput] = useState("");
  const [markerShape, setMarkerShape] = useState<MarkerStyle>(getStoredMarkerStyle);
  const [markerSize, setMarkerSize] = useState<MarkerSize>(() => loadMarkerSize());

  useEffect(() => {
    saveMarkerSize(markerSize);
  }, [markerSize]);

  useEffect(() => {
    saveMarkerStyle(markerShape);
  }, [markerShape]);
  const svgRef = useRef<SVGSVGElement>(null);
  const isTyping = useRef(false);

  useEffect(() => {
    if (mode === "Edit") saveScenario(scenario);
  }, [scenario, mode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !isTyping.current) {
        if (e.key === "z") {
          e.preventDefault();
          const u = historyUndo(history);
          if (u) {
            setHistory(u.history);
            setScenario(u.present);
            setAnnounce("undone");
          }
          return;
        }
        if (e.key === "y") {
          e.preventDefault();
          const r = historyRedo(history);
          if (r) {
            setHistory(r.history);
            setScenario(r.present);
            setAnnounce("redone");
          }
          return;
        }
      }
      if (!selectedId) return;
      const step = e.shiftKey ? SHIFT_STEP : STEP;
      let dx = 0,
        dy = 0;
      if (e.key === "ArrowLeft") dx = -step;
      else if (e.key === "ArrowRight") dx = step;
      else if (e.key === "ArrowUp") dy = -step;
      else if (e.key === "ArrowDown") dy = step;
      else return;
      e.preventDefault();
      const last = scenario.keyframes[scenario.keyframes.length - 1];
      let nx = 0,
        ny = 0;
      if (selectedId === "ball") {
        nx = last.ball.x + dx;
        ny = last.ball.y + dy;
      } else {
        const p = last.players.find((pl) => pl.id === selectedId);
        if (!p) return;
        nx = p.x + dx;
        ny = p.y + dy;
      }
      const updated = dragEntity(scenario, selectedId, nx, ny, time);
      setScenario(updated);
      setHistory(historyPush(history, updated));
      setAnnounce(`moved ${selectedId}`);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [history, scenario, selectedId, time]);

  const maxT = useMemo(() => scenario.keyframes[scenario.keyframes.length - 1].t, [scenario]);
  const sample = useMemo(() => sampleScenario(scenario, time), [scenario, time]);
  const violations = sample.violations;
  const M = GOAL_VIEWBOX_MARGIN;
  const viewBox = {
    x: -M,
    y: -M,
    width: scenario.pitch.length + 2 * M,
    height: scenario.pitch.width + 2 * M,
  };
  const { ref: editorStageRef, width: editorWidth, scale: editorScale } = useStageSize(viewBox);
  const editorMarkerMult = markerSizeMultiplier(markerSize);
  const editorDiameterPx =
    editorWidth > 0 ? markerDiameter(editorWidth, editorMarkerMult) : 44 * editorMarkerMult;
  const editorBallR =
    editorScale > 0
      ? ballDiameter(editorWidth > 0 ? editorWidth : 34, editorMarkerMult) / (2 * editorScale)
      : 0.6;
  const {
    handlePointerDown: hookPointerDown,
    handlePointerMove,
    handlePointerUp,
  } = usePitchDrag({
    svgRef,
    viewBox,
    pitch: scenario.pitch,
    getPosition: (id) => {
      if (id === "ball") return { x: sample.ball.x, y: sample.ball.y };
      const p = sample.players.find((pl) => pl.id === id);
      return p ? { x: p.x, y: p.y } : undefined;
    },
    onMove: (id, x, y) => {
      const updated = dragEntity(scenario, id, x, y, time);
      if (updated === scenario) return;
      setScenario(updated);
      setHistory(historyPush(history, updated));
    },
    clamp: (p) => ({
      x: Math.max(0, Math.min(scenario.pitch.length, p.x)),
      y: Math.max(0, Math.min(scenario.pitch.width, p.y)),
    }),
  });
  const handlePointerDown = (e: React.PointerEvent<SVGGElement>, id: string) => {
    hookPointerDown(e, id);
    setSelectedId(id);
  };

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTimeInput(e.target.value);
    const v = Number(e.target.value);
    if (Number.isFinite(v)) setTime(Math.max(0, Math.min(maxT, v)));
  };

  const handleAddKeyframe = () => {
    const next = addKeyframe(scenario, time);
    setScenario(next);
    setHistory(historyPush(history, next));
    setAnnounce("keyframe added");
  };

  const handleAddTeamPlayer = (teamId: "A" | "B") => {
    const res = addPlayer(scenario, teamId);
    if ("error" in res) {
      setAnnounce(res.error);
      return;
    }
    setScenario(res.scenario);
    setHistory(historyPush(history, res.scenario));
    setAnnounce(`Added player ${res.number} to ${teamId === "A" ? "Team A" : "Team B"}`);
  };

  const commitRemoval = (scenarioAfter: Scenario) => {
    setScenario(scenarioAfter);
    setHistory(historyPush(history, scenarioAfter));
    setAnnounce("Player removed from every keyframe");
  };

  const handleRemoveTeamPlayer = (teamId: "A" | "B") => {
    const teamPlayers = scenario.players.filter((p) => p.team === teamId);
    if (teamPlayers.length <= 1) {
      setAnnounce("Each team needs at least one player");
      return;
    }
    const target = teamPlayers.reduce((max, p) => (p.number > max.number ? p : max));
    const res = removePlayer(scenario, target.id);
    if ("error" in res) {
      setAnnounce(res.error);
      return;
    }
    if (res.distinctMovement) {
      setPendingRemoval({ playerId: target.id, teamId });
      return;
    }
    commitRemoval(res.scenario);
  };

  const handleDuplicate = (index: number) => {
    const next = duplicateKeyframe(scenario, index);
    if (next === scenario) return;
    setScenario(next);
    setHistory(historyPush(history, next));
    setAnnounce("keyframe duplicated");
  };

  const handleDelete = (index: number) => {
    const next = deleteKeyframe(scenario, index);
    if (next === scenario) return;
    setScenario(next);
    setHistory(historyPush(history, next));
    setAnnounce("keyframe deleted");
  };

  const handleSetTime = (index: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value);
    if (!Number.isFinite(v)) return;
    const res = setKeyframeTime(scenario, index, v);
    if (res.error) {
      setAnnounce(res.error);
      return;
    }
    setScenario(res.scenario);
    setHistory(historyPush(history, res.scenario));
  };

  const handleCaption = (index: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const res = setCaption(scenario, index, e.target.value);
    if (res.error) {
      setAnnounce(res.error);
      return;
    }
    setScenario(res.scenario);
    setHistory(historyPush(history, res.scenario));
  };

  const handleTag = (index: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const res = setTag(scenario, index, e.target.value);
    if (res.error) {
      setAnnounce(res.error);
      return;
    }
    setScenario(res.scenario);
    setHistory(historyPush(history, res.scenario));
  };

  const handleHighlight = (index: number, id: string) => {
    const cur = scenario.keyframes[index].highlight;
    const next = cur === id ? undefined : id;
    const res = setHighlight(scenario, index, next);
    setScenario(res.scenario);
    setHistory(historyPush(history, res.scenario));
    setAnnounce(`highlight ${next ?? "cleared"}`);
  };

  const handleUndo = () => {
    const u = historyUndo(history);
    if (!u) return;
    setHistory(u.history);
    setScenario(u.present);
    setAnnounce("undone");
  };

  const handleRedo = () => {
    const r = historyRedo(history);
    if (!r) return;
    setHistory(r.history);
    setScenario(r.present);
    setAnnounce("redone");
  };

  const handleReset = () => setConfirm("reset");
  const doReset = () => {
    setScenario(exampleScenario);
    setHistory(createHistory(exampleScenario));
    setTime(0);
    setSelectedId(null);
    setConfirm(null);
    setAnnounce("reset to example");
  };

  const handleNew = () => setConfirm("new");
  const doNew = () => {
    const next = newMiniScenario();
    setScenario(next);
    setHistory(createHistory(next));
    setTime(0);
    setSelectedId(null);
    setConfirm(null);
    setAnnounce("new scenario");
  };

  const handleExport = () => {
    const blob = new Blob([exportScenario(scenario)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "scenario.json";
    a.click();
    URL.revokeObjectURL(url);
    setAnnounce("exported");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = importScenario(reader.result as string);
      if (result.errors.length > 0) {
        setAnnounce(result.errors.join("; "));
        return;
      }
      if (!result.scenario) {
        setAnnounce("import failed");
        return;
      }
      setScenario(result.scenario);
      setHistory(createHistory(result.scenario));
      setTime(0);
      setSelectedId(null);
      setAnnounce("imported");
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="p-6 space-y-4" id="editor">
      <div className="flex items-center gap-2">
        <button
          onClick={() => onModeChange("Replay")}
          aria-pressed={mode !== "Edit"}
          className="px-3 py-1 border border-border rounded-controls text-sm text-text hover:text-text hover:bg-surface"
        >
          Replay
        </button>
        <button
          onClick={() => onModeChange("Edit")}
          aria-pressed={mode === "Edit"}
          className={`px-3 py-1 border border-border rounded-controls text-sm ${mode === "Edit" ? "bg-accent text-background border-accent" : "text-text"}`}
        >
          Edit
        </button>
        {mode === "Edit" && (
          <span role="status" aria-live="polite" className="ml-4 text-xs text-muted-foreground">
            {announce}
          </span>
        )}
      </div>

      <div className="mt-2 flex items-center gap-2 border rounded p-2 text-sm">
        <button
          type="button"
          onClick={() => setMarkerShape((s) => (s === "shirt" ? "circle" : "shirt"))}
          aria-pressed={markerShape === "shirt"}
          className="px-2 py-1 border border-border rounded-controls bg-surface text-text"
        >
          Marker style: {markerShape === "shirt" ? "Shirt" : "Circle"}
        </button>
        <span className="text-xs text-muted-foreground">Remembered in localStorage</span>
        <div className="flex items-center gap-2" role="group" aria-label="Marker size">
          <span className="text-sm">Marker size:</span>
          {(["small", "medium", "large"] as MarkerSize[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setMarkerSize(s)}
              aria-pressed={markerSize === s}
              className={`px-2 py-1 text-xs border border-border rounded-controls ${
                markerSize === s
                  ? "bg-accent text-background border-accent"
                  : "bg-surface text-text"
              }`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {mode === "Edit" && (
        <section className="panel border rounded-panels p-3 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              disabled={!canUndo}
              onClick={handleUndo}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="border border-border rounded-controls px-2 py-1 text-xs text-text disabled:opacity-50"
            >
              ↩ Undo
            </button>
            <button
              disabled={!canRedo}
              onClick={handleRedo}
              title="Redo (Ctrl+Y)"
              aria-label="Redo"
              className="border border-border rounded-controls px-2 py-1 text-xs text-text disabled:opacity-50"
            >
              ↪ Redo
            </button>
            <button
              onClick={handleExport}
              aria-label="Export JSON"
              className="border border-border rounded-controls px-2 py-1 text-xs text-text"
            >
              Export JSON
            </button>
            <label className="flex items-center gap-1 cursor-pointer">
              Import JSON
              <input type="file" accept=".json" onChange={handleImport} className="sr-only" />
            </label>
            <button
              onClick={handleReset}
              aria-label="Reset to example"
              className="border border-border rounded-controls px-2 py-1 text-xs text-text"
            >
              Reset to example
            </button>
            <button
              onClick={handleNew}
              aria-label="New 2v2 scenario"
              className="border border-border rounded-controls px-2 py-1 text-xs text-text"
            >
              New scenario
            </button>
          </div>

          <section className="panel border rounded-panels p-3 space-y-2" aria-label="Team sizes">
            <div className="font-medium">Team sizes</div>
            {scenario.teams.map((team) => {
              const count = scenario.players.filter((p) => p.team === team.id).length;
              const atMax = count >= MAX_TEAM_SIZE_OPEN;
              const atMin = count <= 1;
              const teamId = team.id as "A" | "B";
              return (
                <div
                  key={team.id}
                  className="flex items-center gap-2"
                  role="group"
                  aria-label={`${team.name} players`}
                >
                  <span className="w-24 text-sm">{team.name}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTeamPlayer(teamId)}
                    disabled={atMin}
                    aria-label={`Decrease ${team.name} players`}
                    className="px-2 py-1 border border-border rounded-controls bg-surface text-sm text-text disabled:opacity-50"
                  >
                    −
                  </button>
                  <span className="w-8 text-center" aria-live="polite">
                    {count}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddTeamPlayer(teamId)}
                    disabled={atMax}
                    aria-label={`Increase ${team.name} players`}
                    className="px-2 py-1 border border-border rounded-controls bg-surface text-sm text-text disabled:opacity-50"
                  >
                    +
                  </button>
                  {atMin && <span className="text-xs text-muted-foreground">Minimum 1</span>}
                  {atMax && (
                    <span className="text-xs text-muted-foreground">
                      Maximum {MAX_TEAM_SIZE_OPEN}
                    </span>
                  )}
                </div>
              );
            })}
          </section>

          <div className="flex items-center gap-2">
            <label className="text-sm">Time:</label>
            <input
              type="number"
              step="0.01"
              min="0"
              max={maxT}
              value={timeInput === "" ? time.toFixed(2) : timeInput}
              onChange={handleTimeChange}
              onFocus={() => {
                isTyping.current = true;
              }}
              onBlur={() => {
                isTyping.current = false;
              }}
              className="w-20 text-sm border border-border rounded-controls bg-surface px-1 py-0.5 text-text focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
              aria-label="Current time"
            />
            <span className="text-xs text-muted-foreground">{maxT.toFixed(2)} s max</span>
            <button onClick={handleAddKeyframe} aria-label="Add keyframe at current time">
              Add keyframe
            </button>
          </div>

          {violations.length > 0 && (
            <div className="p-2 border border-accent/30 bg-accent/10 rounded text-sm text-accent space-y-1">
              <div className="font-medium">Speed warnings</div>
              {violations.map((v, i) => (
                <div key={i} className="flex items-center gap-1">
                  <span>⚠</span>
                  <span>{v}</span>
                </div>
              ))}
            </div>
          )}

          <div className="overflow-x-auto border rounded">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b">
                  <th className="p-2">Time</th>
                  <th className="p-2">Caption</th>
                  <th className="p-2">Tag</th>
                  <th className="p-2">Highlight</th>
                  <th className="p-2">Tools</th>
                </tr>
              </thead>
              <tbody>
                {scenario.keyframes.map((kf, i) => {
                  const players = scenario.players;
                  return (
                    <tr key={i} className="border-b">
                      <td className="p-2">
                        <input
                          type="number"
                          step="0.01"
                          value={kf.t.toFixed(2)}
                          onChange={handleSetTime(i)}
                          className="w-20 border border-border rounded-controls bg-surface px-1 py-0.5 text-sm text-text focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                          aria-label={`Keyframe ${i} time`}
                          onFocus={() => {
                            isTyping.current = true;
                          }}
                          onBlur={() => {
                            isTyping.current = false;
                          }}
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={kf.caption ?? ""}
                          maxLength={80}
                          onChange={handleCaption(i)}
                          className="w-full border border-border rounded-controls bg-surface px-1 py-0.5 text-sm text-text focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                          aria-label={`Keyframe ${i} caption`}
                          onFocus={() => {
                            isTyping.current = true;
                          }}
                          onBlur={() => {
                            isTyping.current = false;
                          }}
                        />
                        <span className="text-xs text-muted-foreground block">
                          {kf.caption?.length ?? 0}/80
                        </span>
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={kf.tag ?? ""}
                          maxLength={30}
                          onChange={handleTag(i)}
                          className="w-full border border-border rounded-controls bg-surface px-1 py-0.5 text-sm text-text focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                          aria-label={`Keyframe ${i} tag`}
                          onFocus={() => {
                            isTyping.current = true;
                          }}
                          onBlur={() => {
                            isTyping.current = false;
                          }}
                        />
                        <span className="text-xs text-muted-foreground block">
                          {kf.tag?.length ?? 0}/30
                        </span>
                      </td>
                      <td className="p-2">
                        {players.map((pl) => (
                          <label key={pl.id} className="flex items-center gap-1 cursor-pointer">
                            <input
                              type="radio"
                              checked={kf.highlight === pl.id}
                              onChange={() => handleHighlight(i, pl.id)}
                              aria-label={`Highlight ${pl.number} at keyframe ${i}`}
                            />
                            <span className="text-xs">{pl.number}</span>
                          </label>
                        ))}
                      </td>
                      <td className="p-2">
                        <button
                          onClick={() => handleDuplicate(i)}
                          className="px-2 py-1 border border-border rounded-controls text-xs text-text"
                          aria-label="Duplicate keyframe"
                        >
                          dup
                        </button>
                        <button
                          onClick={() => handleDelete(i)}
                          disabled={scenario.keyframes.length <= 2}
                          className="px-2 py-1 border border-border rounded-controls text-xs text-destructive"
                          aria-label="Delete keyframe"
                        >
                          del
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {confirm === "reset" && (
            <div className="p-2 border border-accent/30 bg-accent/10 rounded text-sm text-accent space-y-2">
              <div>Reset to the illustrative example? Current edits will be lost.</div>
              <div className="flex gap-2">
                <button
                  onClick={doReset}
                  className="bg-accent text-background px-3 py-1 rounded-controls text-sm"
                >
                  Confirm reset
                </button>
                <button
                  onClick={() => setConfirm(null)}
                  className="border border-border rounded-controls px-3 py-1 text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
          {confirm === "new" && (
            <div className="p-2 border border-accent/30 bg-accent/10 rounded text-sm text-accent space-y-2">
              <div>Create a new 2v2 mini pitch scenario? Current edits will be lost.</div>
              <div className="flex gap-2">
                <button
                  onClick={doNew}
                  className="bg-accent text-background px-3 py-1 rounded-controls text-sm"
                >
                  Confirm new
                </button>
                <button
                  onClick={() => setConfirm(null)}
                  className="border border-border rounded-controls px-3 py-1 text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
          {pendingRemoval && (
            <div className="p-2 border border-accent/30 bg-accent/10 rounded text-sm text-accent space-y-2">
              <div>
                Remove{" "}
                {scenario.players.find((p) => p.id === pendingRemoval.playerId)?.label ?? "this"}{" "}
                player from {pendingRemoval.teamId === "A" ? "Team A" : "Team B"}? Their movement
                across keyframes is distinct. This deletes them from every keyframe.
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const res = removePlayer(scenario, pendingRemoval.playerId);
                    if ("error" in res) {
                      setAnnounce(res.error);
                    } else {
                      commitRemoval(res.scenario);
                    }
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
        </section>
      )}

      <div className="mt-2 flex items-center gap-2">
        <button type="button" disabled aria-pressed={false}>
          Tilt
        </button>
        <span className="text-xs text-muted-foreground">Tilt is available in Replay</span>
      </div>

      {mode === "Edit" && (
        <div ref={editorStageRef} className="w-full">
          <svg
            ref={svgRef}
            viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
            className="h-80 w-full border border-border"
            style={{ touchAction: "none" }}
            role="group"
            aria-label="Editable tactical pitch"
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={handlePointerUp}
          >
            <Backdrop
              length={scenario.pitch.length}
              width={scenario.pitch.width}
              orient="horizontal"
              margin={M}
            />
            {sample.players.map((p) => {
              const pl = scenario.players.find((pl) => pl.id === p.id);
              const team = pl ? scenario.teams.find((t) => t.id === pl.team) : null;
              const teamId = (pl?.team as "A" | "B") ?? "A";
              const colour = team ? team.colour : "#999";
              const textColour = markerNumberColour(colour);
              const selected = selectedId === p.id;
              return (
                <Marker
                  key={p.id}
                  x={p.x}
                  y={p.y}
                  teamId={teamId}
                  teamColour={colour}
                  textColour={textColour}
                  number={pl?.number ?? p.id}
                  shape={markerShape}
                  selected={selected}
                  diameterPx={editorDiameterPx}
                  scale={editorScale}
                  onPointerDown={(e) => handlePointerDown(e, p.id)}
                  ariaLabel={`Player ${pl?.number ?? p.id}, ${pl?.team ?? ""}, selected ${selected}`}
                  ariaPressed={selected}
                />
              );
            })}
            <circle
              cx={sample.ball.x}
              cy={sample.ball.y}
              r={editorBallR}
              fill="#f2efe8"
              onPointerDown={(e) => handlePointerDown(e, "ball")}
              role="button"
              tabIndex={0}
              aria-label={`Ball, selected ${selectedId === "ball"}`}
              aria-pressed={selectedId === "ball"}
              className="cursor-pointer"
            />
            <Goals
              length={scenario.pitch.length}
              width={scenario.pitch.width}
              orient="horizontal"
            />
          </svg>
        </div>
      )}
    </div>
  );
}
