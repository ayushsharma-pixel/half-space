import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { exampleScenario } from "@/lib/scenario/example";
import { sampleScenario } from "@/lib/scenario/sample";

export const Route = createFileRoute("/board")({
  component: Board,
});

function Board() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [time, setTime] = useState(0);
  const raf = useRef<number | null>(null);
  const last = useRef<number | null>(null);
  const sample = sampleScenario(exampleScenario, time);
  const maxT = exampleScenario.keyframes[exampleScenario.keyframes.length - 1].t;

  useEffect(() => {
    if (!playing) return;
    const loop = (now: number) => {
      if (last.current == null) last.current = now;
      const dt = (now - last.current) / 1000;
      last.current = now;
      setTime((t) => {
        const nt = t + dt * speed;
        if (nt >= maxT) {
          setPlaying(false);
          return maxT;
        }
        return nt;
      });
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      last.current = null;
    };
  }, [playing, speed, maxT]);

  return (
    <main id="main-content" tabIndex={-1} className="p-6">
      <h1 className="text-2xl font-bold">Board</h1>
      <p className="text-sm text-muted">Illustrative example</p>
      <svg viewBox="0 0 40 30" className="mt-4 h-64 w-full border">
        {sample.players.map((p) => {
          const team = exampleScenario.teams.find(
            (t) => t.id === exampleScenario.players.find((pl) => pl.id === p.id)?.team,
          );
          return <circle key={p.id} cx={p.x} cy={p.y} r={1.2} fill={team?.colour ?? "#fff"} />;
        })}
        <circle cx={sample.ball.x} cy={sample.ball.y} r={0.6} fill="#EDEBDD" />
      </svg>
      <div className="mt-4 flex gap-2">
        <button onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>
        <button
          onClick={() => {
            setPlaying(false);
            setTime(0);
          }}
        >
          Restart
        </button>
        {[0.25, 0.5, 1, 2].map((s) => (
          <button key={s} onClick={() => setSpeed(s)} className={speed === s ? "font-bold" : ""}>
            {s}x
          </button>
        ))}
      </div>
      <input
        type="range"
        min={0}
        max={maxT}
        step={0.01}
        value={time}
        onChange={(e) => setTime(Number(e.target.value))}
        className="mt-4 w-full"
      />
      <p className="mt-2 font-mono text-sm">{time.toFixed(2)}s</p>
      <ul className="mt-4 text-sm">
        {sample.violations.map((v, i) => (
          <li key={i}>{v}</li>
        ))}
      </ul>
    </main>
  );
}
