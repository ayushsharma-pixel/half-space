import { PX, PY, PW, PH } from "./constants";

export function markerDiameter(widthPx: number, size: number): number {
  return Math.min(46, Math.max(26, 0.045 * widthPx)) * size;
}

export function viewBoxScale(widthPx: number): number {
  return widthPx / 1000;
}

export interface InverseMatrix {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
}

export interface GrabOffset {
  dx: number;
  dy: number;
}

export function clientToFrac(
  point: { x: number; y: number },
  inverse: InverseMatrix,
  grab: GrabOffset,
): [number, number] {
  const sx = point.x * inverse.a + point.y * inverse.c + inverse.e;
  const sy = point.x * inverse.b + point.y * inverse.d + inverse.f;
  const fx = Math.min(1, Math.max(0, (sx + grab.dx - PX) / PW));
  const fy = Math.min(1, Math.max(0, (sy + grab.dy - PY) / PH));
  return [fx, fy];
}
