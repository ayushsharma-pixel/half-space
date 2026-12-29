export function markerDiameter(pitchPxWidth: number, multiplier = 1): number {
  if (pitchPxWidth <= 0) {
    return Math.min(56, Math.max(20, 34 * multiplier));
  }
  return Math.min(56, Math.max(20, pitchPxWidth * 0.06 * multiplier));
}

export function ballDiameter(pitchPxWidth: number, multiplier = 1): number {
  const w = pitchPxWidth > 0 ? pitchPxWidth : 34;
  return Math.min(16, Math.max(8, w * 0.015 * multiplier));
}

export function lineStrokeWidth(scale: number): number {
  if (!scale || scale <= 0) return 0.15;
  return Math.max(0.15, 1.5 / scale);
}

export function markerSizeMultiplier(size: "small" | "medium" | "large"): number {
  switch (size) {
    case "small":
      return 0.75;
    case "large":
      return 1.3;
    default:
      return 1.0;
  }
}
