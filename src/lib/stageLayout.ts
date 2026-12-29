export interface PitchDims {
  length: number; // metres, x
  width: number; // metres, y
}

export interface StageLayout {
  widthPx: number;
  heightPx: number;
  pxPerMetre: number;
  pitchRectPx: { x: number; y: number; width: number; height: number };
  goalMarginPx: number;
}

export function computeStageLayout(
  containerWidthPx: number,
  pitch: PitchDims,
  maxHeightPx: number,
): StageLayout {
  const w = containerWidthPx > 0 ? containerWidthPx : 800;
  const mh = maxHeightPx > 0 ? maxHeightPx : 560;
  const goalMarginMetres = 4;
  const aspect = (pitch.length + 2 * goalMarginMetres) / (pitch.width + 2 * goalMarginMetres);
  const widthPx = Math.min(w, mh * aspect);
  const heightPx = widthPx / aspect;
  const pxPerMetre = widthPx / (pitch.length + 2 * goalMarginMetres);
  const goalMarginPx = goalMarginMetres * pxPerMetre;
  const pitchRectPx = {
    x: goalMarginPx,
    y: goalMarginPx,
    width: pitch.length * pxPerMetre,
    height: pitch.width * pxPerMetre,
  };
  return { widthPx, heightPx, pxPerMetre, pitchRectPx, goalMarginPx };
}

export function toPx(
  xMetres: number,
  yMetres: number,
  pxPerMetre: number,
  originX = 0,
  originY = 0,
): { x: number; y: number } {
  return { x: originX + xMetres * pxPerMetre, y: originY + yMetres * pxPerMetre };
}

export function toMetres(
  xPx: number,
  yPx: number,
  pxPerMetre: number,
  originX = 0,
  originY = 0,
): { x: number; y: number } {
  if (pxPerMetre === 0) return { x: 0, y: 0 };
  return { x: (xPx - originX) / pxPerMetre, y: (yPx - originY) / pxPerMetre };
}
