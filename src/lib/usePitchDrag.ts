import { useRef, useState, type RefObject } from "react";
import { clientToPitch } from "./geometry";

export interface PitchPoint {
  x: number;
  y: number;
}

export interface UsePitchDragOptions {
  svgRef: RefObject<SVGSVGElement | null>;
  viewBox: { x: number; y: number; width: number; height: number };
  pitch: { length: number; width: number };
  getPosition: (id: string) => PitchPoint | undefined;
  toPointer?: (point: PitchPoint) => PitchPoint;
  toStored?: (point: PitchPoint) => PitchPoint;
  clamp?: (point: PitchPoint) => PitchPoint;
  onMove: (id: string, x: number, y: number) => void;
}

export function usePitchDrag(options: UsePitchDragOptions) {
  const [dragId, setDragId] = useState<string | null>(null);
  const drag = useRef<{
    id: string;
    pointerId: number;
    grabX: number;
    grabY: number;
    lastX: number;
    lastY: number;
  } | null>(null);
  const toPointer = options.toPointer ?? ((p: PitchPoint) => p);
  const toStored = options.toStored ?? ((p: PitchPoint) => p);
  const clamp = options.clamp ?? ((p: PitchPoint) => p);

  const handlePointerDown = (e: React.PointerEvent<SVGGElement>, id: string) => {
    e.preventDefault();
    const svg = options.svgRef.current;
    if (!svg) return;
    const entity = options.getPosition(id);
    if (!entity || !Number.isFinite(entity.x) || !Number.isFinite(entity.y)) return;
    const rect = svg.getBoundingClientRect();
    const pointer = clientToPitch(e.clientX, e.clientY, rect, options.viewBox, options.pitch);
    if (!Number.isFinite(pointer.x) || !Number.isFinite(pointer.y)) return;
    const entityPointer = toPointer(entity);
    drag.current = {
      id,
      pointerId: e.pointerId,
      grabX: pointer.x - entityPointer.x,
      grabY: pointer.y - entityPointer.y,
      lastX: entity.x,
      lastY: entity.y,
    };
    if (typeof svg.setPointerCapture === "function") svg.setPointerCapture(e.pointerId);
    setDragId(id);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const state = drag.current;
    const svg = options.svgRef.current;
    if (!state || !svg || state.pointerId !== e.pointerId) return;
    e.preventDefault();
    const rect = svg.getBoundingClientRect();
    const pointer = clientToPitch(e.clientX, e.clientY, rect, options.viewBox, options.pitch);
    if (!Number.isFinite(pointer.x) || !Number.isFinite(pointer.y)) return;
    const nextPointer = { x: pointer.x - state.grabX, y: pointer.y - state.grabY };
    const nextStoredRaw = toStored(nextPointer);
    const nextStored = clamp(nextStoredRaw);
    if (!Number.isFinite(nextStored.x) || !Number.isFinite(nextStored.y)) return;
    if (nextStored.x === state.lastX && nextStored.y === state.lastY) return;
    state.lastX = nextStored.x;
    state.lastY = nextStored.y;
    options.onMove(state.id, nextStored.x, nextStored.y);
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const state = drag.current;
    const svg = options.svgRef.current;
    if (!state) return;
    if (svg && typeof svg.hasPointerCapture === "function" && svg.hasPointerCapture(e.pointerId)) {
      svg.releasePointerCapture(e.pointerId);
    }
    drag.current = null;
    setDragId(null);
  };

  return { dragId, handlePointerDown, handlePointerMove, handlePointerUp };
}
