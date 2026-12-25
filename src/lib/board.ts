export interface KeyframeLike {
  t: number;
}

// Time-to-keyframe lookup: index of the last keyframe with t <= time, clamped.
export function keyframeIndexAt(keyframes: KeyframeLike[], t: number): number {
  if (keyframes.length === 0) return -1;
  let idx = 0;
  for (let i = 0; i < keyframes.length; i++) {
    if (keyframes[i].t <= t) idx = i;
    else break;
  }
  return idx;
}

// Violation to scrub-bar position: parse "between X and Y s" from a violation
// message and return the midpoint position in [0,1] on the scrub bar.
export function violationScrubPosition(violation: string, maxT: number): number | null {
  const m = violation.match(/between\s+([\d.]+)\s+and\s+([\d.]+)\s+s/);
  if (!m) return null;
  const mid = (Number(m[1]) + Number(m[2])) / 2;
  if (!Number.isFinite(mid) || maxT <= 0) return null;
  const pos = mid / maxT;
  return Math.max(0, Math.min(1, pos));
}

// Marker scaling in screen pixels: convert a metre size to screen pixels,
// enforcing a minimum 44 px touch target.
export function markerSizeScreenPx(metres: number, pxPerMetre: number): number {
  return Math.max(44, metres * pxPerMetre);
}

export function metresToScreenPx(metres: number, pxPerMetre: number): number {
  return metres * pxPerMetre;
}
