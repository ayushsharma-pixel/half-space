import { useRef, useEffect, useState } from "react";
import { sampleScenario } from "@/lib/scenario/sample";
import { type Scenario } from "@/lib/scenario/schema";
import { goalWidth } from "@/lib/pitch/goals";
import { Marker, markerNumberColour } from "@/components/pitch/Marker";
import { computeStageLayout, toPx } from "@/lib/stageLayout";
import { markerSizeMultiplier, markerDiameter, ballDiameter } from "@/lib/markerSize";
import { MarkerScaleProvider } from "@/lib/markerScaleContext";
import type { MarkerStyle } from "@/lib/markerStyle";

interface PixelStageProps {
  scenario: Scenario;
  time: number;
  teamColours: Record<"A" | "B", string>;
  markerShape: MarkerStyle;
  markerSize: "small" | "medium" | "large";
  tilt: boolean;
  trailEnabled: boolean;
  reducedMotion: boolean;
  trailRef: React.RefObject<Map<string, { x: number; y: number; t: number }[]>>;
  frontId: string | null;
  setFrontId: (id: string | null) => void;
}

export function PixelStage({
  scenario,
  time,
  teamColours,
  markerShape,
  markerSize,
  tilt,
  trailEnabled,
  reducedMotion,
  trailRef,
  frontId,
  setFrontId,
}: PixelStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const mult = markerSizeMultiplier(markerSize);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => setWidth(el.getBoundingClientRect().width || 800);
    measure();
    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measure);
      ro.observe(el);
    }
    window.addEventListener("resize", measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const containerWidth = width > 0 ? width : 800;
  const maxHeight = typeof window !== "undefined" ? window.innerHeight * 0.7 : 560;
  const layout = computeStageLayout(containerWidth, scenario.pitch, maxHeight);
  const { widthPx, heightPx, pxPerMetre, pitchRectPx } = layout;

  const sample = sampleScenario(scenario, time);

  // trail recording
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
  }, [sample.players, time, trailEnabled, reducedMotion, trailRef]);

  const orderedPlayers = [...sample.players].sort((a, b) => {
    if (a.id === frontId) return 1;
    if (b.id === frontId) return -1;
    return 0;
  });

  const diameterPx = markerDiameter(layout.widthPx, mult);
  const ballDiamPx = ballDiameter(layout.widthPx, mult);
  const ballR = ballDiamPx / 2;

  const goalG = goalWidth(scenario.pitch.width);
  const goalDepthPx = Math.min(36, Math.max(14, 0.045 * layout.widthPx));
  const goalHeightPx = Math.max(28, goalG * pxPerMetre);

  const pitchX = pitchRectPx.x;
  const pitchY = pitchRectPx.y;
  const pitchW = pitchRectPx.width;
  const pitchH = pitchRectPx.height;
  const cx = pitchX + pitchW / 2;
  const cy = pitchY + pitchH / 2;

  const showPenalty = scenario.pitch.length >= 52.5 && scenario.pitch.width >= 44;

  const toStage = (mx: number, my: number) => toPx(mx, my, pxPerMetre, pitchX, pitchY);

  return (
    <div
      style={{ marginInline: "auto", width: layout.widthPx }}
      className="border border-border rounded-panels bg-surface"
    >
      <svg
        width={widthPx}
        height={heightPx}
        viewBox={`0 0 ${widthPx} ${heightPx}`}
        style={{ display: "block" }}
      >
        {/* ground */}
        <rect x={0} y={0} width={widthPx} height={heightPx} fill="#0a0b0c" />
        {/* pitch fill */}
        <rect x={pitchX} y={pitchY} width={pitchW} height={pitchH} fill="#1e252b" />
        {/* mowing stripes */}
        <defs>
          <pattern
            id="ps-stripes"
            width={pitchW}
            height={pitchH / 10}
            patternUnits="userSpaceOnUse"
          >
            <rect width={pitchW} height={pitchH / 20} fill="#33373e" opacity={0.05} />
          </pattern>
        </defs>
        <rect x={pitchX} y={pitchY} width={pitchW} height={pitchH} fill="url(#ps-stripes)" />
        {/* boundary + lines */}
        <g stroke="#f2efe8" strokeOpacity={0.85} strokeWidth={2} fill="none">
          <rect x={pitchX} y={pitchY} width={pitchW} height={pitchH} />
          {/* halfway line vertical */}
          <line x1={cx} y1={pitchY} x2={cx} y2={pitchY + pitchH} />
          <circle cx={cx} cy={cy} r={9.15 * pxPerMetre} />
          <circle cx={cx} cy={cy} r={3} className="fill-pitch-line" fill="#f2efe8" />
          {showPenalty && (
            <>
              {[0, 1].map((side) => {
                const gx = side === 0 ? pitchX : pitchX + pitchW - 16.5 * pxPerMetre;
                return (
                  <g key={side}>
                    <rect x={gx} y={pitchY} width={16.5 * pxPerMetre} height={pitchH} />
                    <rect
                      x={side === 0 ? pitchX : pitchX + pitchW - 5.5 * pxPerMetre}
                      y={cy - 5.5 * pxPerMetre}
                      width={5.5 * pxPerMetre}
                      height={11 * pxPerMetre}
                    />
                  </g>
                );
              })}
            </>
          )}
        </g>
        {/* goals */}
        {[-1, 1].map((side) => {
          const gx = side === -1 ? pitchX - goalDepthPx : pitchX + pitchW;
          const gy = cy - goalHeightPx / 2;
          return (
            <g key={side}>
              <rect
                x={gx}
                y={gy}
                width={goalDepthPx}
                height={goalHeightPx}
                fill="#16191c"
                stroke="#3a4148"
                strokeWidth={1}
              />
              <defs>
                <pattern id={`ps-net-${side}`} width={6} height={6} patternUnits="userSpaceOnUse">
                  <path d="M0 6 L6 0" stroke="#f2efe8" strokeWidth={1} opacity={0.4} fill="none" />
                </pattern>
              </defs>
              <rect
                x={gx}
                y={gy}
                width={goalDepthPx}
                height={goalHeightPx}
                fill={`url(#ps-net-${side})`}
              />
              <rect x={gx} y={gy} width={3} height={goalHeightPx} fill="#f2efe8" />
              <rect
                x={gx}
                y={gy + goalHeightPx - 3}
                width={goalDepthPx}
                height={3}
                fill="#f2efe8"
              />
            </g>
          );
        })}
        {/* trail */}
        {trailEnabled && !reducedMotion && (
          <g strokeWidth={2} opacity={0.3}>
            {Array.from(trailRef.current.entries()).map(([id, points]) => {
              const player = scenario.players.find((pl) => pl.id === id);
              const team = scenario.teams.find((t) => t.id === player?.team);
              const colour = team ? teamColours[team.id as "A" | "B"] : "#fff";
              if (points.length < 2) return null;
              return (
                <polyline
                  key={id}
                  points={points
                    .map((pt) => {
                      const q = toStage(pt.x, pt.y);
                      return `${q.x},${q.y}`;
                    })
                    .join(" ")}
                  fill="none"
                  stroke={colour}
                />
              );
            })}
          </g>
        )}
        {/* markers */}
        <MarkerScaleProvider value={{ diameterPx, scale: 1 }}>
          {orderedPlayers.map((p) => {
            const player = scenario.players.find((pl) => pl.id === p.id);
            const team = scenario.teams.find((t) => t.id === player?.team);
            const teamId = (team?.id as "A" | "B") ?? "A";
            const colour = team ? teamColours[teamId] : "#fff";
            const textColour = markerNumberColour(colour);
            const q = toStage(p.x, p.y);
            return (
              <g
                key={p.id}
                style={{
                  transform: tilt ? `rotate(${-5}deg)` : undefined,
                  transformOrigin: `${q.x}px ${q.y}px`,
                }}
              >
                <Marker
                  x={q.x}
                  y={q.y}
                  teamId={teamId}
                  teamColour={colour}
                  textColour={textColour}
                  number={player?.number ?? player?.label ?? p.id}
                  shape={markerShape}
                  facing={p.facing}
                  diameterPx={diameterPx}
                  scale={1}
                  onPointerEnter={() => setFrontId(p.id)}
                  onPointerLeave={() => setFrontId(frontId === p.id ? null : frontId)}
                />
              </g>
            );
          })}
        </MarkerScaleProvider>
        {/* ball */}
        <circle
          cx={toStage(sample.ball.x, sample.ball.y).x}
          cy={toStage(sample.ball.x, sample.ball.y).y}
          r={ballR}
          fill="#f2efe8"
        />
      </svg>
    </div>
  );
}
