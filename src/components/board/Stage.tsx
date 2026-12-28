import type { ReactNode } from "react";
import { type ViewBox } from "@/lib/geometry";
import { markerDiameter } from "@/lib/markerSize";
import { MarkerScaleProvider, useMarkerScale } from "@/lib/markerScaleContext";
import { useStageSize } from "@/lib/useStageSize";

interface StageProps {
  children: ReactNode;
  viewBox: ViewBox;
}

export function Stage({ children, viewBox }: StageProps): ReactNode {
  const { ref, width, scale } = useStageSize(viewBox);
  const diameterPx = width > 0 ? markerDiameter(width) : 44;
  const { diameterPx: ctxDiameter, scale: ctxScale } = useMarkerScale();
  return (
    <MarkerScaleProvider
      value={{ diameterPx: ctxDiameter ?? diameterPx, scale: ctxScale ?? scale }}
    >
      <div
        ref={ref}
        className="w-full max-h-[70vh] flex items-center justify-center border border-border rounded-panels bg-surface"
      >
        {children}
      </div>
    </MarkerScaleProvider>
  );
}
