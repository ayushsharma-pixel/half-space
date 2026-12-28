import type { Keyframe, Link, Scenario } from "./scenario/schema";
import type { SampledPlayer } from "./scenario/sample";

export interface LinkSegment {
  fromId: string;
  toId: string;
  style: Link["style"];
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface Tilt {
  enabled: boolean;
  angleDeg: number;
  perspectivePx: number;
}

export const DEFAULT_TILT: Tilt = { enabled: false, angleDeg: 60, perspectivePx: 800 };

function radians(deg: number): number {
  return (deg * Math.PI) / 180;
}

// Find the annotation keyframe in effect at time t (applies until the next keyframe).
// Keyframes are strictly increasing in t.
export function annotationsAt(scenario: Scenario, t: number): Keyframe | undefined {
  let latest: Keyframe | undefined;
  for (const kf of scenario.keyframes) {
    if (kf.t <= t) latest = kf;
    else break;
  }
  return latest;
}

// Sound-effect word active at time t: the sfx of the keyframe currently in effect.
// Returns undefined when no keyframe in effect carries an sfx.
export function activeSfx(scenario: Scenario, t: number): string | undefined {
  return annotationsAt(scenario, t)?.sfx;
}

// Build line segments for annotation links, endpoints at sampled player positions.
export function linkSegments(players: SampledPlayer[], links: Link[] | undefined): LinkSegment[] {
  if (!links) return [];
  const pos = new Map<string, { x: number; y: number }>();
  for (const p of players) pos.set(p.id, { x: p.x, y: p.y });
  return links.map((l) => {
    const a = pos.get(l.from);
    const b = pos.get(l.to);
    return {
      fromId: l.from,
      toId: l.to,
      style: l.style,
      x1: a?.x ?? 0,
      y1: a?.y ?? 0,
      x2: b?.x ?? 0,
      y2: b?.y ?? 0,
    };
  });
}

// Project a pitch point (x in [0,length], y in [0,width]) to normalized screen [0,1]^2.
// Top-down: identity. Tilted: orthographic projection after rotating about the X axis,
// which keeps markers upright when counter-rotated and is exactly invertible.
export function tiltProject(
  x: number,
  y: number,
  pitch: { length: number; width: number },
  tilt: Tilt,
): { sx: number; sy: number } {
  const nx = x / pitch.length;
  const ny = y / pitch.width;
  const cx = nx - 0.5;
  const cy = 0.5 - ny; // screen y up
  let sy = cy;
  if (tilt.enabled) {
    const cos = Math.cos(radians(tilt.angleDeg));
    sy = cy * cos;
  }
  return { sx: cx + 0.5, sy: 0.5 - sy };
}

// Inverse of tiltProject (normalized screen -> pitch metres).
export function tiltUnproject(
  sx: number,
  sy: number,
  pitch: { length: number; width: number },
  tilt: Tilt,
): { x: number; y: number } {
  const cx = sx - 0.5;
  let cy = 0.5 - sy;
  if (tilt.enabled) {
    const cos = Math.cos(radians(tilt.angleDeg));
    cy = cy / cos;
  }
  const nx = cx + 0.5;
  const ny = 0.5 - cy;
  return { x: nx * pitch.length, y: ny * pitch.width };
}

// CSS transform string for a tilted container wrapper.
export function tiltContainerTransform(tilt: Tilt): string {
  if (!tilt.enabled) return "none";
  return `perspective(${tilt.perspectivePx}px) rotateX(${tilt.angleDeg}deg)`;
}

// Counter-rotation to keep markers upright in tilted mode.
export function tiltMarkerCounterTransform(tilt: Tilt): string {
  if (!tilt.enabled) return "none";
  return `rotateX(${-tilt.angleDeg}deg)`;
}
