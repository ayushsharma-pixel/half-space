export interface ViewBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function clientToPitch(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  vb: ViewBox,
  pitch: { length: number; width: number },
): { x: number; y: number } {
  const rx = (clientX - rect.left) / rect.width;
  const ry = (clientY - rect.top) / rect.height;
  const vx = vb.x + rx * vb.width;
  const vy = vb.y + ry * vb.height;
  const x = (vx / vb.width) * pitch.length; // simplified
  const y = (vy / vb.height) * pitch.width;
  return { x: Math.max(0, Math.min(pitch.length, x)), y: Math.max(0, Math.min(pitch.width, y)) };
}

export function contrastColor(hex: string): "#000" | "#fff" {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.5 ? "#000" : "#fff";
}
