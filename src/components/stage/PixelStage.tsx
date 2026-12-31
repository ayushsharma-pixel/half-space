import { useRef, useEffect, useState } from "react";
import { sampleScenario } from "@/lib/scenario/sample";
import {
  annotationsAt,
  activeSfx,
  linkSegments,
  tiltProject,
  tiltContainerTransform,
  tiltMarkerCounterTransform,
} from "@/lib/explainer";
import { type Scenario } from "@/lib/scenario/schema";
import { goalWidth } from "@/lib/pitch/goals";
import { computeStageLayout, toPx } from "@/lib/stageLayout";
import { markerSizeMultiplier, markerDiameter, ballDiameter } from "@/lib/markerSize";
import { Marker, markerNumberColour } from "@/components/pitch/Marker";
import { MarkerScaleProvider } from "@/lib/markerScaleContext";
import type { MarkerStyle } from "@/lib/markerStyle";
import { CaptionBox } from "@/components/panel/CaptionBox";

const HERO_TILT = { enabled: true, angleDeg: 35, perspectivePx: 900 };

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
  interactive?: boolean;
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
  interactive = true,
}: PixelStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const mult = markerSizeMultiplier(markerSize);
  const tiltConfig = tilt ? { ...HERO_TILT } : { enabled: false, angleDeg: 0, perspectivePx: 900 };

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
  const pitchX = pitchRectPx.x;
  const pitchY = pitchRectPx.y;
  const pitchW = pitchRectPx.width;
  const pitchH = pitchRectPx.height;
  const cx = pitchX + pitchW / 2;
  const cy = pitchY + pitchH / 2;

  const sample = sampleScenario(scenario, time);
  const annotation = annotationsAt(scenario, time);
  const segments = linkSegments(sample.players, annotation?.links);
  const sfxWord = activeSfx(scenario, time);
  const highlighted = annotation?.highlight
    ? sample.players.find((p) => p.id === annotation.highlight)
    : undefined;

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

  const [displaySfx, setDisplaySfx] = useState<{ word: string; started: number } | null>(null);
  const prevSfx = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (reducedMotion) {
      prevSfx.current = undefined;
      setDisplaySfx(null);
      return;
    }
    if (sfxWord && sfxWord !== prevSfx.current) {
      prevSfx.current = sfxWord;
      setDisplaySfx({ word: sfxWord, started: performance.now() });
    } else if (!sfxWord) {
      prevSfx.current = undefined;
      setDisplaySfx(null);
    }
  }, [sfxWord, reducedMotion]);

  useEffect(() => {
    if (!displaySfx) return;
    const remaining = 900 - (performance.now() - displaySfx.started);
    if (remaining <= 0) {
      setDisplaySfx(null);
      return;
    }
    const t = setTimeout(() => setDisplaySfx(null), remaining);
    return () => clearTimeout(t);
  }, [displaySfx]);

  const now = performance.now();
  const showingSfx = !!displaySfx && now - displaySfx.started < 900 && !reducedMotion;
  const showingLines = !!displaySfx && now - displaySfx.started < 400 && !reducedMotion;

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

  const showPenalty = scenario.pitch.length >= 52.5 && scenario.pitch.width >= 44;

  const toStage = (mx: number, my: number) => {
    if (tiltConfig.enabled) {
      const { sx, sy } = tiltProject(mx, my, scenario.pitch, tiltConfig);
      return { x: pitchX + sx * pitchW, y: pitchY + sy * pitchH };
    }
    return toPx(mx, my, pxPerMetre, pitchX, pitchY);
  };

  let sfxPos: { x: number; y: number; fontSize: number } | null = null;
  if (showingSfx && sfxWord) {
    const fontSize = Math.min(34, Math.max(18, 0.04 * widthPx));
    const textWidth = sfxWord.length * fontSize * 0.6;
    let x = highlighted ? toStage(highlighted.x, highlighted.y).x : widthPx / 2;
    let y = highlighted
      ? toStage(highlighted.x, highlighted.y).y - diameterPx - 10
      : heightPx * 0.25;
    x = Math.max(textWidth / 2, Math.min(widthPx - textWidth / 2, x));
    y = Math.max(fontSize, Math.min(heightPx - fontSize, y));
    sfxPos = { x, y, fontSize };
  }

  return (
    <div
      style={{ marginInline: "auto", width: layout.widthPx }}
      className="border border-border rounded-panels bg-surface"
    >
      <CaptionBox tag={annotation?.tag} caption={annotation?.caption} />
      <svg
        width={widthPx}
        height={heightPx}
        viewBox={`0 0 ${widthPx} ${heightPx}`}
        style={{
          display: "block",
          transform: tiltConfig.enabled ? tiltContainerTransform(tiltConfig) : undefined,
          transformOrigin: "center",
        }}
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
        {/* focus ring (highlighted player) */}
        {highlighted && (
          <circle
            cx={toStage(highlighted.x, highlighted.y).x}
            cy={toStage(highlighted.x, highlighted.y).y}
            r={diameterPx / 2 + 4}
            fill="none"
            stroke="#fff"
            strokeWidth={2}
            pointerEvents="none"
          />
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
            const isHighlighted = highlighted?.id === p.id;
            return (
              <g
                key={p.id}
                style={{
                  transform: tiltConfig.enabled
                    ? tiltMarkerCounterTransform(tiltConfig)
                    : undefined,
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
                  highlighted={isHighlighted}
                  interactive={interactive}
                  onPointerEnter={interactive ? () => setFrontId(p.id) : undefined}
                  onPointerLeave={
                    interactive ? () => setFrontId(frontId === p.id ? null : frontId) : undefined
                  }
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
        {/* links */}
        {segments.map((s, i) => {
          const p1 = toStage(s.x1, s.y1);
          const p2 = toStage(s.x2, s.y2);
          const mx = (p1.x + p2.x) / 2;
          const my = (p1.y + p2.y) / 2;
          return (
            <g key={i}>
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#E5432D"
                strokeWidth={2}
                strokeDasharray={
                  s.style === "dashed" ? "10 10" : s.style === "broken" ? "4 14" : undefined
                }
              />
              {s.style === "broken" && (
                <g>
                  <line
                    x1={mx - 6}
                    y1={my - 6}
                    x2={mx + 6}
                    y2={my + 6}
                    stroke="#E5432D"
                    strokeWidth={2}
                  />
                  <line
                    x1={mx + 6}
                    y1={my - 6}
                    x2={mx - 6}
                    y2={my + 6}
                    stroke="#E5432D"
                    strokeWidth={2}
                  />
                </g>
              )}
            </g>
          );
        })}
        {/* zones */}
        {annotation?.zones?.map((zone, i) => {
          const z = toStage(zone.x, zone.y);
          const z2 = toStage(zone.x + zone.width, zone.y + zone.height);
          return (
            <g key={i}>
              <rect
                x={z.x}
                y={z.y}
                width={z2.x - z.x}
                height={z2.y - z.y}
                fill="none"
                stroke={zone.kind === "danger" ? "#E5432D" : "#4DA3FF"}
                strokeWidth={1.5}
                strokeDasharray="6 6"
                pointerEvents="none"
              />
              <text
                x={z.x + 4}
                y={z.y + 14}
                fontSize="12px"
                fontWeight="600"
                fill="#f2efe8"
                pointerEvents="none"
              >
                {zone.label}
              </text>
            </g>
          );
        })}
        {/* sfx word */}
        {sfxPos && (
          <text
            x={sfxPos.x}
            y={sfxPos.y}
            textAnchor="middle"
            dominantBaseline="central"
            className="sfx-word"
            style={{ fontSize: `${sfxPos.fontSize}px` }}
            aria-hidden="true"
          >
            {sfxWord}
          </text>
        )}
        {/* speed lines */}
        {showingLines && sfxPos && (
          <g className="sfx-lines">
            <line x1={sfxPos.x - 12} y1={sfxPos.y + 6} x2={sfxPos.x - 24} y2={sfxPos.y + 2} />
            <line x1={sfxPos.x - 8} y1={sfxPos.y + 8} x2={sfxPos.x - 20} y2={sfxPos.y + 8} />
            <line x1={sfxPos.x} y1={sfxPos.y + 10} x2={sfxPos.x - 16} y2={sfxPos.y + 10} />
            <line x1={sfxPos.x + 8} y1={sfxPos.y + 8} x2={sfxPos.x - 12} y2={sfxPos.y + 8} />
            <line x1={sfxPos.x + 12} y1={sfxPos.y + 6} x2={sfxPos.x - 8} y2={sfxPos.y + 2} />
          </g>
        )}
      </svg>
    </div>
  );
}
