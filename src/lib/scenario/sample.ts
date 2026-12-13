import { SPEED_CEILING, ROLE_SPEED_DEFAULTS } from "./constants";
import type { Scenario } from "./schema";

export type SpeedLevel = "ok" | "amber" | "red";

export interface SampledPlayer {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number;
  speed: number;
  level: SpeedLevel;
}

export interface SampleResult {
  t: number;
  players: SampledPlayer[];
  ball: { x: number; y: number; z?: number };
  violations: string[];
}

function clamp(t: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, t));
}

export function sampleScenario(
  scenario: Scenario,
  t: number,
  easing = (x: number) => x,
): SampleResult {
  const kfs = scenario.keyframes;
  if (kfs.length === 0) throw new Error("no keyframes");
  const t0 = kfs[0].t;
  const tN = kfs[kfs.length - 1].t;
  const tc = clamp(t, t0, tN);
  // find segment
  let i = 0;
  while (i < kfs.length - 2 && tc > kfs[i + 1].t) i++;
  const a = kfs[i];
  const b = kfs[Math.min(i + 1, kfs.length - 1)];
  const span = b.t - a.t;
  const u = span === 0 ? 0 : (tc - a.t) / span;
  const eu = easing(u);

  const playerMap = new Map(a.players.map((p) => [p.id, p]));
  const playerMapB = new Map(b.players.map((p) => [p.id, p]));

  const violations: string[] = [];
  const sampled: SampledPlayer[] = scenario.players.map((pl) => {
    const pa = playerMap.get(pl.id)!;
    const pb = playerMapB.get(pl.id)!;
    const x = pa.x + (pb.x - pa.x) * eu;
    const y = pa.y + (pb.y - pa.y) * eu;
    const dt = span || 1;
    const vx = (pb.x - pa.x) / dt;
    const vy = (pb.y - pa.y) / dt;
    const speed = Math.hypot(vx, vy);
    // facing
    let facing = 0;
    if (speed > 1e-9) facing = Math.atan2(vy, vx);
    else {
      // keep last direction: search previous keyframes
      let found = false;
      for (let j = i; j > 0; j--) {
        const pa2 = kfs[j - 1].players.find((p) => p.id === pl.id);
        const pb2 = kfs[j].players.find((p) => p.id === pl.id);
        if (pa2 && pb2) {
          const dx = pb2.x - pa2.x;
          const dy = pb2.y - pa2.y;
          if (Math.hypot(dx, dy) > 1e-9) {
            facing = Math.atan2(dy, dx);
            found = true;
            break;
          }
        }
      }
      if (!found) {
        const team = scenario.teams.find((tm) => tm.id === pl.team);
        facing = team?.attacks === "right" ? 0 : Math.PI;
      }
    }
    // limits
    const limits =
      scenario.speedLimits?.[pl.id] ??
      (pl.role ? ROLE_SPEED_DEFAULTS[pl.role] : ROLE_SPEED_DEFAULTS.general);
    let level: SpeedLevel = "ok";
    if (speed > (limits?.red ?? 9.5) || speed > SPEED_CEILING) level = "red";
    else if (speed > (limits?.amber ?? 7.5)) level = "amber";
    if (level !== "ok") {
      violations.push(
        `Player ${pl.number} (${pl.role ?? "general"}) averages ${speed.toFixed(1)} m/s between ${a.t.toFixed(1)} and ${b.t.toFixed(1)} s (limit ${level === "red" ? (limits?.red ?? 9.5).toFixed(1) : (limits?.amber ?? 7.5).toFixed(1)})`,
      );
    }
    return { id: pl.id, x, y, vx, vy, facing, speed, level };
  });

  const ba = a.ball;
  const bb = b.ball;
  const ball = {
    x: ba.x + (bb.x - ba.x) * eu,
    y: ba.y + (bb.y - ba.y) * eu,
    z: ba.z !== undefined && bb.z !== undefined ? ba.z + (bb.z - ba.z) * eu : ba.z,
  };

  return { t: tc, players: sampled, ball, violations };
}
