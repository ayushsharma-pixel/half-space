export interface ViewBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CoordSystem {
  width: number;
  height: number;
}

export function clientToPitch(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  vb: ViewBox,
  pitch: { length: number; width: number },
  preserveAspectRatio: "xMidYMid meet" | "none" = "xMidYMid meet",
  coordSystem: CoordSystem = { width: 100, height: 100 },
): { x: number; y: number } {
  let scale = 1,
    offX = 0,
    offY = 0;
  if (preserveAspectRatio !== "none") {
    const sx = rect.width / vb.width;
    const sy = rect.height / vb.height;
    scale = Math.min(sx, sy);
    offX = (rect.width - vb.width * scale) / 2;
    offY = (rect.height - vb.height * scale) / 2;
  }
  const vx = vb.x + ((clientX - rect.left - offX) / (vb.width * scale)) * vb.width;
  const vy = vb.y + ((clientY - rect.top - offY) / (vb.height * scale)) * vb.height;
  const x = (vx / coordSystem.width) * pitch.length;
  const y = (vy / coordSystem.height) * pitch.width;
  return { x: Math.max(0, Math.min(pitch.length, x)), y: Math.max(0, Math.min(pitch.width, y)) };
}

export function contrastColor(hex: string): "#000" | "#fff" {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.5 ? "#000" : "#fff";
}
