import type { ReactNode } from "react";
import { type ViewBox } from "@/lib/geometry";
import { markerDiameter } from "@/lib/markerSize";
import { MarkerScaleProvider } from "@/lib/markerScaleContext";
import { useStageSize } from "@/lib/useStageSize";

interface StageProps {
  children: ReactNode;
  viewBox: ViewBox;
  markerMultiplier?: number;
}

export function Stage({ children, viewBox, markerMultiplier = 1 }: StageProps): ReactNode {
  const { ref, width, scale } = useStageSize(viewBox);
  const diameterPx = width > 0 ? markerDiameter(width, markerMultiplier) : 44 * markerMultiplier;
  const aspect = viewBox.width / viewBox.height;
  return (
    <MarkerScaleProvider value={{ diameterPx, scale }}>
      <div
        ref={ref}
        className="w-full max-h-[70vh] flex items-center justify-center border border-border rounded-panels bg-surface"
        style={{ width: `min(100%, calc(70vh * ${aspect}))` }}
      >
        {children}
      </div>
    </MarkerScaleProvider>
  );
}
