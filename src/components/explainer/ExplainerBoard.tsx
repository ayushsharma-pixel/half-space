import { useRef, useState } from "react";
import { sampleScenario } from "@/lib/scenario/sample";
import type { Scenario } from "@/lib/scenario/schema";
import {
  annotationsAt,
  linkSegments,
  tiltContainerTransform,
  tiltProject,
  DEFAULT_TILT,
} from "@/lib/explainer";
import { contrastColor } from "@/lib/geometry";

const SHIRT_PATH = "M -2 0 L -2 3 L -1 4 L 1 4 L 2 3 L 2 0 L 1.2 -1.2 L 0 -2 L -1.2 -1.2 Z";

type MarkerShape = "circle" | "shirt";

interface ExplainerBoardProps {
  scenario: Scenario;
  time: number;
  tilt: boolean;
  markerShape: MarkerShape;
  onToggleTilt: () => void;
  onChangeMarkerShape: (shape: MarkerShape) => void;
}

const teamShapes: Record<string, "circle" | "shirt"> = {
  A: "circle",
  B: "shirt",
};

export function ExplainerBoard({
  scenario,
  time,
  tilt,
  markerShape,
  onToggleTilt,
  onChangeMarkerShape,
}: ExplainerBoardProps) {
  const sample = sampleScenario(scenario, time);
  const annotation = annotationsAt(scenario, time);
  const prevKeyframe = useRef<string | undefined>(undefined);
  const [announced, setAnnounced] = useState("");

  if (annotation && annotation.caption && prevKeyframe.current !== annotation.caption) {
    prevKeyframe.current = annotation.caption;
    setAnnounced(`${annotation.tag ?? ""} ${annotation.caption}`.trim());
  }

  const playersById = new Map(scenario.players.map((p) => [p.id, p]));
  const teamsById = new Map(scenario.teams.map((t) => [t.id, t]));
  const segments = linkSegments(sample.players, annotation?.links);
  const highlighted = annotation?.highlight
    ? sample.players.find((p) => p.id === annotation.highlight)
    : undefined;

  const pitchW = scenario.pitch.length;
  const pitchH = scenario.pitch.width;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="sr-only" aria-live="polite">
        {announced}
      </div>
      {annotation?.caption && (
        <h2 className="text-xl font-bold tracking-tighter">{annotation.caption}</h2>
      )}
      {annotation?.tag && (
        <span className="inline-block px-2 py-0.5 rounded border text-xs font-medium tracking-widest uppercase">
          {annotation.tag}
        </span>
      )}

      <div className="flex items-center gap-2 mt-2">
        <button
          onClick={onToggleTilt}
          aria-pressed={tilt}
          className="px-2 py-1 text-xs border rounded"
        >
          {tilt ? "Top-down" : "Tilted"}
        </button>
        <button
          onClick={() => onChangeMarkerShape(markerShape === "circle" ? "shirt" : "circle")}
          aria-label={`Marker shape ${markerShape}`}
          className="px-2 py-1 text-xs border rounded"
        >
          {markerShape === "circle" ? "Shirt markers" : "Circle markers"}
        </button>
      </div>

      <div className="relative inline-block">
        <svg
          viewBox={`0 0 ${pitchW} ${pitchH}`}
          className="h-80 w-full border overflow-visible"
          style={{
            transform: tiltContainerTransform(
              tilt ? DEFAULT_TILT : { ...DEFAULT_TILT, enabled: false },
            ),
            transformOrigin: "center",
          }}
          role="group"
          aria-label="Tactical pitch explainer"
        >
          {annotation?.zones?.map((zone, i) => (
            <g key={i}>
              <rect
                x={zone.x}
                y={zone.y}
                width={zone.width}
                height={zone.height}
                fill={zone.kind === "danger" ? "#E5432D" : "#4DA3FF"}
                opacity={0.15}
                stroke={zone.kind === "danger" ? "#E5432D" : "#4DA3FF"}
                strokeWidth="0.15"
              />
              <text
                x={zone.x + 0.2}
                y={zone.y + 1.2}
                fontSize="12px"
                fontWeight="600"
                fill={zone.kind === "danger" ? "#E5432D" : "#4DA3FF"}
              >
                {zone.label}
              </text>
            </g>
          ))}
          {segments.map((s, i) => {
            const midX = (s.x1 + s.x2) / 2;
            const midY = (s.y1 + s.y2) / 2;
            return (
              <g key={i}>
                <line
                  x1={s.x1}
                  y1={s.y1}
                  x2={s.x2}
                  y2={s.y2}
                  stroke="#E5432D"
                  strokeWidth="0.18"
                  strokeDasharray={
                    s.style === "dashed" ? "1 1" : s.style === "broken" ? "0.2 2" : undefined
                  }
                  vectorEffect="non-scaling-stroke"
                />
                {s.style === "broken" && (
                  <g>
                    <line
                      x1={midX - 0.6}
                      y1={midY - 0.6}
                      x2={midX + 0.6}
                      y2={midY + 0.6}
                      stroke="#E5432D"
                      strokeWidth="0.14"
                      vectorEffect="non-scaling-stroke"
                    />
                    <line
                      x1={midX + 0.6}
                      y1={midY - 0.6}
                      x2={midX - 0.6}
                      y2={midY + 0.6}
                      stroke="#E5432D"
                      strokeWidth="0.14"
                      vectorEffect="non-scaling-stroke"
                    />
                  </g>
                )}
              </g>
            );
          })}
          {sample.players.map((p) => {
            const pl = playersById.get(p.id);
            const team = teamsById.get(pl?.team ?? "");
            const colour = team ? team.colour : "#999";
            const textColour = contrastColor(colour);
            const shape =
              markerShape === "shirt" ? (teamShapes[pl?.team ?? "A"] ?? "circle") : "circle";
            const isHighlighted = highlighted?.id === p.id;
            const { sx, sy } = tiltProject(
              p.x,
              p.y,
              scenario.pitch,
              tilt ? DEFAULT_TILT : { ...DEFAULT_TILT, enabled: false },
            );
            return (
              <g
                key={p.id}
                transform={`translate(${sx * pitchW} ${(1 - sy) * pitchH})`}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Player ${pl?.number ?? pl?.label}, ${pl?.team}, ${pl?.role ?? ""}${isHighlighted ? ", highlighted" : ""}`}
              >
                {isHighlighted && (
                  <circle
                    r="2.6"
                    fill="none"
                    stroke="#E5432D"
                    strokeWidth="0.22"
                    vectorEffect="non-scaling-stroke"
                  />
                )}
                {shape === "shirt" ? (
                  <path
                    d={SHIRT_PATH}
                    fill={colour}
                    stroke={textColour}
                    strokeWidth="0.06"
                    vectorEffect="non-scaling-stroke"
                    transform="scale(0.9)"
                  />
                ) : (
                  <circle
                    r="1.3"
                    fill={colour}
                    stroke={textColour}
                    strokeWidth="0.08"
                    vectorEffect="non-scaling-stroke"
                  />
                )}
                <text
                  x="0"
                  y="0.35"
                  textAnchor="middle"
                  dominantBaseline="central"
                  style={{ font: "700 12px var(--font-mono)", fill: textColour }}
                >
                  {pl?.number ?? pl?.label}
                </text>
                <line
                  x1="0"
                  y1="0"
                  x2={Math.cos(p.facing) * 1.6}
                  y2={-Math.sin(p.facing) * 1.6}
                  stroke={textColour}
                  strokeWidth="0.07"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
