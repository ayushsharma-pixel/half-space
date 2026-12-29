export function pxPerUnit(renderedWidthPx: number, viewBoxWidthUnits: number): number {
  if (!Number.isFinite(renderedWidthPx) || renderedWidthPx <= 0) return 1;
  if (!Number.isFinite(viewBoxWidthUnits) || viewBoxWidthUnits <= 0) return 1;
  const v = renderedWidthPx / viewBoxWidthUnits;
  if (!Number.isFinite(v) || v === 0) return 1;
  return v;
}

export function pxToUnits(px: number, pxPerUnit: number): number {
  if (!Number.isFinite(px) || !Number.isFinite(pxPerUnit) || pxPerUnit === 0) return px;
  const v = px / pxPerUnit;
  if (!Number.isFinite(v)) return px;
  return v;
}

export function stageContainerWidthPx(
  maxHeightPx: number,
  aspect: number,
  maxWidthPx: number,
): number {
  if (!Number.isFinite(maxHeightPx) || maxHeightPx <= 0) return maxWidthPx;
  if (!Number.isFinite(aspect) || aspect <= 0) return maxWidthPx;
  if (!Number.isFinite(maxWidthPx) || maxWidthPx <= 0) return maxHeightPx * aspect;
  return Math.min(maxWidthPx, maxHeightPx * aspect);
}
