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
  preserveAspectRatio: "xMidYMid meet" | "none" = "xMidYMid meet",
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
  const x = ((vx - vb.x) / vb.width) * pitch.length;
  const y = ((vy - vb.y) / vb.height) * pitch.width;
  return { x: Math.max(0, Math.min(pitch.length, x)), y: Math.max(0, Math.min(pitch.width, y)) };
}

export function clientToMarkerPosition(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  vb: ViewBox,
  preserveAspectRatio: "xMidYMid meet" | "none" = "xMidYMid meet",
): { x: number; y: number } {
  const pt = clientToPitch(
    clientX,
    clientY,
    rect,
    vb,
    { length: 100, width: 100 },
    preserveAspectRatio,
  );
  const x = Math.max(0, Math.min(100, pt.x));
  const y = Math.max(0, Math.min(100, 100 - pt.y));
  return { x, y };
}

export const WCAG_MIN_CONTRAST = 4.5;

function parseHex(hex: string): { r: number; g: number; b: number } {
  const h =
    hex.length === 4
      ? hex
          .slice(1)
          .split("")
          .map((c) => c + c)
          .join("")
      : hex.slice(1);
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

function linearize(c: number): number {
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = parseHex(hex);
  return 0.2126 * linearize(r / 255) + 0.7152 * linearize(g / 255) + 0.0722 * linearize(b / 255);
}

export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

export function contrastColor(hex: string): "#000" | "#fff" {
  return contrastRatio(hex, "#000") >= WCAG_MIN_CONTRAST
    ? "#000"
    : contrastRatio(hex, "#fff") >= WCAG_MIN_CONTRAST
      ? "#fff"
      : contrastRatio(hex, "#000") >= contrastRatio(hex, "#fff")
        ? "#000"
        : "#fff";
}
