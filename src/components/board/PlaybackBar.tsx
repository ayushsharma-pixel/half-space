import type { ReactNode } from "react";

interface PlaybackBarProps {
  playing: boolean;
  setPlaying: (v: boolean) => void;
  speed: number;
  setSpeed: (v: number) => void;
  time: number;
  setTime: (v: number) => void;
  maxT: number;
  onRestart: () => void;
  onToggleTilt: () => void;
  onToggleLoop: () => void;
  tilt: boolean;
  loop: boolean;
}

export function PlaybackBar({
  playing,
  setPlaying,
  speed,
  setSpeed,
  time,
  setTime,
  maxT,
  onRestart,
  onToggleTilt,
  onToggleLoop,
  tilt,
  loop,
}: PlaybackBarProps): ReactNode {
  return (
    <div className="flex flex-wrap items-center gap-2 border border-border rounded-panels bg-surface p-2 text-sm">
      <button
        type="button"
        onClick={() => setPlaying(!playing)}
        aria-pressed={playing}
        className="px-2 py-1 border border-border rounded-controls text-text"
      >
        {playing ? "Pause" : "Play"}
      </button>
      <button
        type="button"
        onClick={onRestart}
        aria-label="Restart"
        className="px-2 py-1 border border-border rounded-controls text-text"
      >
        Restart
      </button>
      <label className="flex items-center gap-1 text-xs text-muted-foreground">Speed</label>
      <select
        value={speed}
        onChange={(e) => setSpeed(Number(e.target.value))}
        className="border border-border rounded-controls bg-surface px-1 py-0.5 text-text"
        aria-label="Playback speed"
      >
        {[0.5, 1, 1.5, 2].map((s) => (
          <option key={String(s)} value={s}>
            {s}×
          </option>
        ))}
      </select>
      <div className="flex-1 min-w-[120px]">
        <input
          type="range"
          min="0"
          max={maxT}
          step="0.01"
          value={time}
          onChange={(e) => setTime(Number(e.target.value))}
          className="w-full h-1 bg-surface accent-accent"
          aria-label="Scrub time"
        />
      </div>
      <span className="text-muted-foreground tabular-nums">
        {time.toFixed(2)}s / {maxT.toFixed(2)}s
      </span>
      <button
        type="button"
        onClick={onToggleTilt}
        aria-pressed={tilt}
        className="px-2 py-1 border border-border rounded-controls text-xs text-muted-foreground aria-pressed:text-accent aria-pressed:border-accent"
      >
        Tilt
      </button>
      <button
        type="button"
        onClick={onToggleLoop}
        aria-pressed={loop}
        className="px-2 py-1 border border-border rounded-controls text-xs text-muted-foreground aria-pressed:text-accent aria-pressed:border-accent"
      >
        Loop
      </button>
    </div>
  );
}
