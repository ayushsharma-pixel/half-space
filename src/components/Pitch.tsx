import { useRef, useState, type ReactNode, type PointerEvent } from "react";
import type { Slot } from "@/lib/formations";
import { clientToPitch } from "@/lib/geometry";

const W = 68;
const H = 105;
const VIEWBOX = { x: -3, y: -3, width: W + 6, height: H + 6 };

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

export function Pitch({ markers, formation, selectedId, onSelect, onMove, showZones }: PitchProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const pointerId = useRef<number | null>(null);
  const grabOffset = useRef<{ x: number; y: number } | null>(null);

  const toPct = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const pt = clientToPitch(clientX, clientY, rect, VIEWBOX, { length: 100, width: 100 });
    return pt ? { x: Math.min(97, Math.max(3, pt.x)), y: Math.min(97, Math.max(3, pt.y)) } : null;
  };

  const end = (e: PointerEvent<SVGSVGElement>) => {
    if (pointerId.current !== e.pointerId) return;
    if (svgRef.current?.hasPointerCapture(e.pointerId))
      svgRef.current.releasePointerCapture(e.pointerId);
    pointerId.current = null;
    grabOffset.current = null;
    setDragId(null);
  };

  const handleMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!dragId || !onMove || pointerId.current !== e.pointerId) return;
    e.preventDefault();
    const pt = toPct(e.clientX, e.clientY);
    if (pt && grabOffset.current) {
      onMove(dragId, pt.x - grabOffset.current.x, pt.y - grabOffset.current.y);
    }
  };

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
    <svg
      ref={svgRef}
      viewBox={`-3 -3 ${W + 6} ${H + 6}`}
      className="h-full w-full touch-none select-none"
      style={{ touchAction: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none" }}
      role="group"
      aria-label={`Tactical pitch showing ${formation} formation with ${markers.length} player positions`}
      onPointerMove={handleMove}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onContextMenu={(e) => e.preventDefault()}
    >
      <defs>
        <pattern id="stripes" width={W} height={10.5} patternUnits="userSpaceOnUse">
          <rect width={W} height={5.25} className="fill-surface" />
          <rect y={5.25} width={W} height={5.25} className="fill-surface" opacity={0.82} />
        </pattern>
        <radialGradient id="vignette" cx="50%" cy="50%" r="70%">
          <stop offset="60%" stopColor="black" stopOpacity="0" />
          <stop offset="100%" stopColor="black" stopOpacity={0.15} />
        </radialGradient>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect x={-3} y={-3} width={W + 6} height={H + 6} rx={2} className="fill-background" />
      <rect width={W} height={H} fill="url(#stripes)" />

      {showZones && (
        <g
          className="stroke-pitch-line"
          strokeDasharray="0.6 1"
          strokeWidth={0.15}
          fill="none"
          opacity={0.6}
        >
          <line x1={W / 3} y1={0} x2={W / 3} y2={H} />
          <line x1={(2 * W) / 3} y1={0} x2={(2 * W) / 3} y2={H} />
          <line x1={0} y1={H / 3} x2={W} y2={H / 3} />
          <line x1={0} y1={(2 * H) / 3} x2={W} y2={(2 * H) / 3} />
        </g>
      )}

      <g className="stroke-pitch-line" strokeWidth={0.3} fill="none">
        <rect width={W} height={H} />
        <line x1={0} y1={H / 2} x2={W} y2={H / 2} />
        <circle cx={W / 2} cy={H / 2} r={9.15} />
        <circle cx={W / 2} cy={H / 2} r={0.4} className="fill-pitch-line" />
        {[0, H].map((gy) => {
          const dir = gy === 0 ? 1 : -1;
          return (
            <g key={gy}>
              <rect x={W / 2 - 16.5} y={gy === 0 ? 0 : H - 16.5} width={33} height={16.5} />
              <rect x={W / 2 - 5.5} y={gy === 0 ? 0 : H - 5.5} width={11} height={5.5} />
              <circle cx={W / 2} cy={gy + dir * 11} r={0.4} className="fill-pitch-line" />
              <path
                d={`M ${W / 2 - 7.3} ${gy + dir * 16.5} A 9.15 9.15 0 0 ${gy === 0 ? 0 : 1} ${W / 2 + 7.3} ${gy + dir * 16.5}`}
              />
              <rect x={W / 2 - 3.66} y={gy === 0 ? -2 : H} width={7.32} height={2} />
              <path d="M 0 1 A 1 1 0 0 1 1 0" />
              <path d={`M ${W - 1} 0 A 1 1 0 0 1 ${W} 1`} />
              <path d={`M 0 ${H - 1} A 1 1 0 0 1 1 ${H}`} />
              <path d={`M ${W - 1} ${H} A 1 1 0 0 0 ${W} ${H - 1}`} />
            </g>
          );
        })}
      </g>

      {markers.map((m) => {
        const { cx, cy } = toSvg(m);
        const active = selectedId === m.id;
        const isGk = m.position === "GK";
        const number = numbers[m.id];
        const positionLabel =
          m.position === "GK"
            ? "Goalkeeper"
            : m.position === "DEF"
              ? "Defender"
              : m.position === "MID"
                ? "Midfielder"
                : "Forward";
        const state = active ? "selected" : m.highlight === false ? "unassigned" : "assigned";

        return (
          <g
            key={m.id}
            transform={`translate(${cx} ${cy})`}
            style={{
              transition: dragId === m.id ? "none" : "transform 200ms ease-out",
              transformOrigin: "center center",
            }}
            onPointerDown={(e) => {
              if (pointerId.current !== null) return;
              e.preventDefault();
              onSelect?.(m.id);
              if (!onMove) return;
              const rect = svgRef.current!.getBoundingClientRect();
              const pt = clientToPitch(e.clientX, e.clientY, rect, VIEWBOX, {
                length: 100,
                width: 100,
              });
              const pctX = pt ? Math.min(97, Math.max(3, pt.x)) : m.x;
              const pctY = pt ? Math.min(97, Math.max(3, pt.y)) : m.y;
              grabOffset.current = { x: pctX - m.x, y: pctY - m.y };
              svgRef.current?.setPointerCapture(e.pointerId);
              pointerId.current = e.pointerId;
              setDragId(m.id);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") moveSelected(-1, 0);
              if (e.key === "ArrowRight") moveSelected(1, 0);
              if (e.key === "ArrowUp") moveSelected(0, -1);
              if (e.key === "ArrowDown") moveSelected(0, 1);
              if (e.key === "Enter") onSelect?.(m.id);
            }}
            role="button"
            tabIndex={0}
            aria-label={`${positionLabel} ${number ?? m.label}${m.name ? ` — ${m.name}` : ""}, ${state}`}
            aria-pressed={active}
          >
            <circle r="14" fill="none" />
            {active && <circle r={5} className="fill-primary" opacity={0.3} />}
            <circle
              r={3.1}
              className={
                isGk
                  ? "fill-gold stroke-background"
                  : m.highlight === false
                    ? "fill-secondary stroke-pitch-line"
                    : "fill-primary stroke-background"
              }
              strokeWidth={0.5}
              strokeDasharray={m.highlight === false ? "0.8 0.6" : undefined}
            />
            <text
              y={0.9}
              textAnchor="middle"
              className={m.highlight === false ? "fill-foreground" : "fill-primary-foreground"}
              style={{ font: "700 2.2px var(--font-mono)" }}
            >
              {number ?? m.label}
            </text>
            {m.name && (
              <text
                y={6.2}
                textAnchor="middle"
                className="fill-foreground"
                style={{ font: "600 2.1px var(--font-sans)", paintOrder: "stroke" }}
                stroke="black"
                strokeOpacity={0.6}
                strokeWidth={0.5}
              >
                {m.name.split(" ").slice(-1)[0]}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
