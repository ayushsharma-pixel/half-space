export function markerDiameter(pitchPxWidth: number): number {
  return Math.min(44, Math.max(26, pitchPxWidth * 0.06));
}

export function lineStrokeWidth(scale: number): number {
  if (!scale || scale <= 0) return 0.15;
  return Math.max(0.15, 1.5 / scale);
}
