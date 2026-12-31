import { useEffect, useRef, useState } from "react";
import { shouldPauseHero } from "@/lib/heroPause";
import { PanelFrame } from "@/components/panel/PanelFrame";
import { PixelStage } from "@/components/stage/PixelStage";
import { useScenario } from "@/lib/scenario/scenarioStore";

export function HeroReplay() {
  const { scenario } = useScenario();
  const maxT = scenario.keyframes[scenario.keyframes.length - 1].t;
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const raf = useRef<number | null>(null);
  const last = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const trailRef = useRef<Map<string, { x: number; y: number; t: number }[]>>(new Map());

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

  return (
    <div className="hero-replay" ref={containerRef}>
      <PanelFrame>
        <PixelStage
          scenario={scenario}
          time={time}
          teamColours={{ A: "#E5432D", B: "#4DA3FF" }}
          markerShape="shirt"
          markerSize="medium"
          tilt={true}
          trailEnabled={false}
          reducedMotion={reducedMotion}
          trailRef={trailRef}
          frontId={null}
          setFrontId={() => {}}
          interactive={false}
        />
      </PanelFrame>
      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        aria-pressed={playing}
        className="hero-play"
      >
        {playing ? "Pause" : "Play"}
      </button>
    </div>
  );
}
