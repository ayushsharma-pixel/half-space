import { useEffect, useRef, useState } from "react";
import { exampleScenario } from "@/lib/scenario/example";
import { sampleScenario } from "@/lib/scenario/sample";
import {
  annotationsAt,
  activeSfx,
  linkSegments,
  tiltProject,
  tiltContainerTransform,
  tiltMarkerCounterTransform,
  DEFAULT_TILT,
} from "@/lib/explainer";
import { Marker, markerNumberColour } from "@/components/pitch/Marker";
import { Backdrop } from "@/components/Backdrop";
import { Goals } from "@/components/pitch/Goals";
import { GOAL_VIEWBOX_MARGIN } from "@/lib/pitch/goals";
import { shouldPauseHero } from "@/lib/heroPause";
import { useStageSize } from "@/lib/useStageSize";
import { markerDiameter } from "@/lib/markerSize";
import { pxPerUnit } from "@/lib/stageScale";
import { PanelFrame } from "@/components/panel/PanelFrame";
import { CaptionBox } from "@/components/panel/CaptionBox";

export function HeroReplay() {
  const maxT = exampleScenario.keyframes[exampleScenario.keyframes.length - 1].t;
  const M = GOAL_VIEWBOX_MARGIN;
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const raf = useRef<number | null>(null);
  const last = useRef<number | null>(null);
  const announced = useRef<string | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [live, setLive] = useState("");
  const [sfx, setSfx] = useState<{ word: string; started: number } | null>(null);
  const prevSfx = useRef<string | undefined>(undefined);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) {
        setPlaying(false);
        setTime(0);
      }
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setPlaying(false);
      setTime(0);
    } else {
      setPlaying(true);
    }
  }, [reducedMotion]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) setOnScreen(e.isIntersecting);
      },
      { threshold: 0 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const handler = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", handler);
    setTabVisible(!document.hidden);
    return () => document.removeEventListener("visibilitychange", handler);
  }, []);

  const pausedByVisibility = shouldPauseHero({
    offScreen: !onScreen,
    tabHidden: !tabVisible,
  });

  useEffect(() => {
    if (!playing || pausedByVisibility) return;
    const loop = (now: number) => {
      if (last.current == null) last.current = now;
      const dt = (now - last.current) / 1000;
      last.current = now;
      setTime((t) => {
        const nt = t + dt;
        if (nt >= maxT) return nt - maxT;
        return nt;
      });
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      last.current = null;
    };
  }, [playing, maxT, pausedByVisibility]);

  useEffect(() => {
    const word = activeSfx(exampleScenario, time);
    if (word && word !== prevSfx.current && !reducedMotion) {
      prevSfx.current = word;
      setSfx({ word, started: performance.now() });
    } else if (!word) {
      prevSfx.current = undefined;
    }
  }, [time, reducedMotion]);

  useEffect(() => {
    if (!sfx) return;
    const remaining = 900 - (performance.now() - sfx.started);
    if (remaining <= 0) {
      setSfx(null);
      return;
    }
    const t = setTimeout(() => setSfx(null), remaining);
    return () => clearTimeout(t);
  }, [sfx]);

  useEffect(() => {
    const annotation = annotationsAt(exampleScenario, time);
    if (annotation?.caption && annotation.caption !== announced.current) {
      announced.current = annotation.caption;
      setLive(`${annotation.tag ?? ""} ${annotation.caption}`.trim());
    }
  }, [time]);

  const sample = sampleScenario(exampleScenario, time);
  const annotation = annotationsAt(exampleScenario, time);
  const segments = linkSegments(sample.players, annotation?.links);
  const highlighted = annotation?.highlight
    ? sample.players.find((p) => p.id === annotation.highlight)
    : undefined;

  const playersById = new Map(exampleScenario.players.map((p) => [p.id, p]));
  const teamsById = new Map(exampleScenario.teams.map((t) => [t.id, t]));

  const tilt = { ...DEFAULT_TILT, enabled: true };

  const replayViewBox = { x: -M, y: -M, width: 40 + 2 * M, height: 30 + 2 * M };
  const {
    ref: replayStageRef,
    width: replayWidth,
    scale: replayScale,
  } = useStageSize(replayViewBox);
  const replayDiameterPx = replayWidth > 0 ? markerDiameter(replayWidth) : 44;
  const replayPpu = pxPerUnit(replayWidth, 40 + 2 * M);

  const now = performance.now();
  const showingSfx = !!sfx && now - sfx.started < 900 && !reducedMotion;
  const showingLines = !!sfx && now - sfx.started < 400 && !reducedMotion;
  const sfxWord = sfx ? sfx.word : undefined;

  return (
    <div className="hero-replay" ref={containerRef}>
      <PanelFrame>
        <CaptionBox tag={annotation?.tag} caption={annotation?.caption} />
        <div className="hero-pitch-wrap" ref={replayStageRef}>
          <svg
            viewBox={`${-M} ${-M} ${40 + 2 * M} ${30 + 2 * M}`}
            className="hero-pitch"
            style={{ transform: tiltContainerTransform(tilt), transformOrigin: "center" }}
            role="group"
            aria-label="Interactive explainer pitch looping the built-in example"
          >
            <Backdrop length={40} width={30} orient="horizontal" margin={M} />
            <rect width={40} height={30} className="fill-pitch" />
            <line x1={0} y1={15} x2={40} y2={15} className="stroke-pitch-line" strokeWidth={0.3} />
            <circle
              cx={20}
              cy={15}
              r={9.15}
              className="stroke-pitch-line"
              strokeWidth={0.3}
              fill="none"
            />
            <rect
              x={16.5}
              y={0}
              width={33}
              height={16.5}
              className="stroke-pitch-line"
              strokeWidth={0.3}
              fill="none"
            />
            <rect
              x={16.5}
              y={13.5}
              width={33}
              height={16.5}
              className="stroke-pitch-line"
              strokeWidth={0.3}
              fill="none"
            />
            <Goals length={40} width={30} orient="horizontal" pxPerUnit={replayPpu} />
            {segments.map((s, i) => (
              <line
                key={i}
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                stroke="#E5432D"
                strokeWidth={0.18}
                strokeDasharray={
                  s.style === "dashed" ? "1 1" : s.style === "broken" ? "0.2 2" : undefined
                }
                vectorEffect="non-scaling-stroke"
              />
            ))}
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
            {sample.players.map((p) => {
              const pl = playersById.get(p.id);
              const team = teamsById.get(pl?.team ?? "");
              const colour = team ? team.colour : "#fff";
              const textColour = markerNumberColour(colour);
              const isHighlighted = highlighted?.id === p.id;
              const { sx, sy } = tiltProject(p.x, p.y, exampleScenario.pitch, tilt);
              return (
                <Marker
                  key={p.id}
                  x={sx * 40}
                  y={(1 - sy) * 30}
                  teamId={(pl?.team ?? "A") as "A" | "B"}
                  teamColour={colour}
                  textColour={textColour}
                  number={pl?.number ?? pl?.label ?? p.id}
                  shape="shirt"
                  facing={p.facing}
                  highlighted={isHighlighted}
                  interactive={false}
                  diameterPx={replayDiameterPx}
                  scale={replayScale}
                />
              );
            })}
            <circle cx={sample.ball.x} cy={sample.ball.y} r={0.5} fill="#f2efe8" />
            {showingSfx && highlighted && (
              <g transform={tiltMarkerCounterTransform(tilt)}>
                <text
                  className="sfx-word"
                  x={highlighted.x}
                  y={highlighted.y - 5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="4"
                  aria-hidden="true"
                >
                  {sfxWord}
                </text>
                {showingLines && (
                  <g className="sfx-lines">
                    <line
                      x1={highlighted.x - 2}
                      y1={highlighted.y + 3}
                      x2={highlighted.x - 7}
                      y2={highlighted.y + 1}
                    />
                    <line
                      x1={highlighted.x - 1}
                      y1={highlighted.y + 4}
                      x2={highlighted.x - 6}
                      y2={highlighted.y + 4}
                    />
                    <line
                      x1={highlighted.x}
                      y1={highlighted.y + 5}
                      x2={highlighted.x - 5}
                      y2={highlighted.y + 5}
                    />
                    <line
                      x1={highlighted.x + 1}
                      y1={highlighted.y + 4}
                      x2={highlighted.x - 4}
                      y2={highlighted.y + 4}
                    />
                    <line
                      x1={highlighted.x + 2}
                      y1={highlighted.y + 3}
                      x2={highlighted.x - 3}
                      y2={highlighted.y + 1}
                    />
                  </g>
                )}
              </g>
            )}
          </svg>
        </div>
      </PanelFrame>
      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        aria-pressed={playing}
        className="hero-play"
      >
        {playing ? "Pause" : "Play"}
      </button>
      <span className="sr-only" aria-live="polite">
        {live}
      </span>
    </div>
  );
}
