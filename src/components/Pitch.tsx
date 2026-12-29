import { useRef, type ReactNode } from "react";
import type { Slot } from "@/lib/formations";
import { usePitchDrag } from "@/lib/usePitchDrag";
import { Marker, markerNumberColour } from "@/components/pitch/Marker";
import { type MarkerStyle } from "@/lib/markerStyle";
import { useStageSize } from "@/lib/useStageSize";
import { PitchMarkings } from "@/lib/pitch/markings";
import { pitchStrokeWidth, PITCH_FILL } from "@/lib/pitch/markingsStyle";
import { loadMarkerSize } from "@/lib/markerSizeSetting";
import { markerDiameter, markerSizeMultiplier } from "@/lib/markerSize";
import { pxPerUnit } from "@/lib/stageScale";
import { Backdrop } from "@/components/Backdrop";
import { Goals } from "@/components/pitch/Goals";
import { GOAL_VIEWBOX_MARGIN } from "@/lib/pitch/goals";

const W = 68;
const H = 105;
const M = GOAL_VIEWBOX_MARGIN;
const VIEWBOX = { x: -M, y: -M, width: W + 2 * M, height: H + 2 * M };

export interface PitchMarker extends Slot {
  name?: string | undefined;
  highlight?: boolean;
}

interface PitchProps {
  markers: PitchMarker[];
  formation: string;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  onMove?: (id: string, x: number, y: number) => void;
  showZones?: boolean;
  shape?: MarkerStyle;
  children?: ReactNode;
}

const toSvg = (m: Slot) => ({ cx: (m.x / 100) * W, cy: H - (m.y / 100) * H });

const shirtNumbers: Record<string, Record<string, number>> = {
  "4-3-3": { gk: 1, lb: 3, lcb: 5, rcb: 4, rb: 2, lcm: 8, cdm: 6, rcm: 10, lw: 11, st: 9, rw: 7 },
  "4-2-3-1": {
    gk: 1,
    lb: 3,
    lcb: 5,
    rcb: 4,
    rb: 2,
    ldm: 6,
    rdm: 8,
    lam: 11,
    cam: 10,
    ram: 7,
    st: 9,
  },
  "3-5-2": {
    gk: 1,
    lcb: 5,
    cb: 4,
    rcb: 2,
    lwb: 3,
    lcm: 8,
    cdm: 6,
    rcm: 10,
    rwb: 7,
    lst: 9,
    rst: 11,
  },
};

export function Pitch({
  markers,
  formation,
  selectedId,
  onSelect,
  onMove,
  showZones,
  shape = "shirt",
}: PitchProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const { ref: stageRef, width: stageWidth, scale } = useStageSize(VIEWBOX);
  const markerMult = markerSizeMultiplier(loadMarkerSize());
  const diameterPx = markerDiameter(stageWidth, markerMult);
  const strokeWidth = pitchStrokeWidth(scale);
  const ppu = pxPerUnit(stageWidth, VIEWBOX.width);
  const {
    handlePointerDown: hookPointerDown,
    handlePointerMove,
    handlePointerUp,
  } = usePitchDrag({
    svgRef,
    viewBox: VIEWBOX,
    pitch: { length: 100, width: 100 },
    getPosition: (id) => {
      const m = markers.find((x) => x.id === id);
      return m ? { x: m.x, y: m.y } : undefined;
    },
    toPointer: (p) => ({ x: p.x, y: 100 - p.y }),
    toStored: (p) => ({ x: p.x, y: 100 - p.y }),
    clamp: (p) => ({ x: Math.min(97, Math.max(3, p.x)), y: Math.min(97, Math.max(3, p.y)) }),
    onMove: (id, x, y) => {
      onMove?.(id, x, y);
    },
  });

  const moveSelected = (dx: number, dy: number) => {
    if (!selectedId || !onMove) return;
    const m = markers.find((x) => x.id === selectedId);
    if (!m) return;
    const nx = Math.min(97, Math.max(3, m.x + dx));
    const ny = Math.min(97, Math.max(3, m.y + dy));
    onMove(selectedId, nx, ny);
  };

  const numbers = shirtNumbers[formation] ?? {};
  return (
    <div ref={stageRef} className="h-full w-full">
      <svg
        ref={svgRef}
        viewBox={`${-M} ${-M} ${W + 2 * M} ${H + 2 * M}`}
        className="h-full w-full touch-none select-none"
        style={{ touchAction: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none" }}
        role="group"
        aria-label={`Tactical pitch showing ${formation} formation with ${markers.length} player positions`}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={handlePointerUp}
        onContextMenu={(e) => e.preventDefault()}
      >
        <Backdrop length={H} width={W} orient="vertical" margin={M} />
        <defs>
          <pattern id="stripes" width={W} height={10.5} patternUnits="userSpaceOnUse">
            <rect width={W} height={5.25} className="fill-pitch" />
            <rect y={5.25} width={W} height={5.25} fill="#33373e" opacity={0.05} />
          </pattern>
        </defs>

        <rect
          x={-M}
          y={-M}
          width={W + 2 * M}
          height={H + 2 * M}
          rx={2}
          className="fill-background"
        />
        <rect width={W} height={H} fill={PITCH_FILL} />

        {showZones && (
          <g
            className="stroke-pitch-line"
            strokeDasharray="0.6 1"
            strokeWidth={strokeWidth}
            fill="none"
            opacity={0.6}
          >
            <line x1={W / 3} y1={0} x2={W / 3} y2={H} />
            <line x1={(2 * W) / 3} y1={0} x2={(2 * W) / 3} y2={H} />
            <line x1={0} y1={H / 3} x2={W} y2={H / 3} />
            <line x1={0} y1={(2 * H) / 3} x2={W} y2={(2 * H) / 3} />
          </g>
        )}

        <PitchMarkings length={W} width={H} strokeWidth={strokeWidth} pxPerUnit={ppu} />
        <Goals length={H} width={W} orient="vertical" pxPerUnit={ppu} />

        {markers.map((m) => {
          const { cx, cy } = toSvg(m);
          const active = selectedId === m.id;
          const number = numbers[m.id] ?? m.label;
          const textColour = markerNumberColour("#E5432D");

          const positionLabel =
            m.position === "GK"
              ? "Goalkeeper"
              : m.position === "DEF"
                ? "Defender"
                : m.position === "MID"
                  ? "Midfielder"
                  : "Forward";

          return (
            <Marker
              key={m.id}
              x={cx}
              y={cy}
              teamId="A"
              teamColour="#E5432D"
              textColour={textColour}
              number={number}
              shape={shape}
              selected={active}
              diameterPx={diameterPx}
              scale={scale}
              ariaLabel={`${positionLabel} ${number}, ${m.position}`}
              ariaPressed={active}
              onPointerDown={(e) => {
                onSelect?.(m.id);
                if (onMove) hookPointerDown(e, m.id);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") moveSelected(-1, 0);
                if (e.key === "ArrowRight") moveSelected(1, 0);
                if (e.key === "ArrowUp") moveSelected(0, -1);
                if (e.key === "ArrowDown") moveSelected(0, 1);
                if (e.key === "Enter") onSelect?.(m.id);
              }}
            />
          );
        })}
      </svg>
    </div>
  );
}
