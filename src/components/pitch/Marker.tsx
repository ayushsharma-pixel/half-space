import type { ReactNode } from "react";
import { useContext } from "react";
import { type MarkerStyle } from "@/lib/markerStyle";
import { contrastColor } from "@/lib/geometry";
import { MarkerScaleContext } from "@/lib/markerScaleContext";

const SHIRT_PATH = "M -3 0 L -3 4 L -2 5 L 2 5 L 3 4 L 3 0 L 2 -1.5 L 0 -3 L -2 -1.5 Z";
const COLLAR_STRIPE = "M -2 -1.5 L 2 -1.5";
const SHIRT_BASE_WIDTH = 6;

export interface MarkerProps {
  x: number;
  y: number;
  teamId: "A" | "B";
  teamColour: string;
  textColour: string;
  number: string | number;
  shape: MarkerStyle;
  selected?: boolean;
  highlighted?: boolean;
  facing?: number;
  diameterPx?: number;
  scale?: number;
  onPointerDown?: (e: React.PointerEvent<SVGGElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<SVGGElement>) => void;
  onPointerEnter?: (e: React.PointerEvent<SVGGElement>) => void;
  onPointerLeave?: (e: React.PointerEvent<SVGGElement>) => void;
  onFocus?: (e: React.FocusEvent<SVGGElement>) => void;
  onBlur?: (e: React.FocusEvent<SVGGElement>) => void;
  ariaLabel?: string;
  ariaPressed?: boolean;
  interactive?: boolean;
}

export function markerNumberColour(teamColour: string): string {
  return contrastColor(teamColour);
}

export function Marker({
  x,
  y,
  teamId,
  teamColour,
  textColour,
  number,
  shape,
  selected = false,
  highlighted = false,
  facing = 0,
  diameterPx,
  scale,
  onPointerDown,
  onKeyDown,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ariaLabel,
  ariaPressed = false,
  interactive = true,
}: MarkerProps): ReactNode {
  const ctx = useContext(MarkerScaleContext);
  const d = diameterPx ?? ctx?.diameterPx ?? 44;
  const sc = scale ?? ctx?.scale ?? 1;
  const isTeamB = teamId === "B";
  const isShirt = shape === "shirt";
  const showRing = selected || highlighted;
  const s = sc > 0 ? d / (SHIRT_BASE_WIDTH * sc) : 1;
  const hitR = sc > 0 ? Math.max(d, 44) / (2 * sc) : 3;

  return (
    <g
      transform={`translate(${x} ${y})`}
      onPointerDown={interactive ? onPointerDown : undefined}
      onKeyDown={interactive ? onKeyDown : undefined}
      onPointerEnter={interactive ? onPointerEnter : undefined}
      onPointerLeave={interactive ? onPointerLeave : undefined}
      onFocus={interactive ? onFocus : undefined}
      onBlur={interactive ? onBlur : undefined}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={ariaLabel}
      aria-pressed={interactive ? ariaPressed : undefined}
      className={interactive ? "cursor-pointer" : undefined}
    >
      <circle r={hitR} fill="none" pointerEvents="all" />

      <g transform={`scale(${s})`}>
        {isShirt ? (
          <>
            <path d={SHIRT_PATH} fill={teamColour} stroke={textColour} strokeWidth={9 / d} />
            {isTeamB && (
              <path d={COLLAR_STRIPE} fill="none" stroke={textColour} strokeWidth={10 / d} />
            )}
          </>
        ) : (
          <circle r={1.6 * s} fill={teamColour} stroke={textColour} strokeWidth={8 / d} />
        )}

        {showRing && <circle r={2.6 * s} fill="none" stroke="#fff" strokeWidth={10 / d} />}

        <text
          x="0"
          y="0.3"
          textAnchor="middle"
          dominantBaseline="central"
          style={{
            font: `700 3px var(--font-display)`,
            fill: textColour,
          }}
          pointerEvents="none"
        >
          {number}
        </text>

        <line
          x1="0"
          y1="0"
          x2={Math.cos(facing) * 2 * s}
          y2={Math.sin(facing) * 2 * s}
          stroke={textColour}
          strokeWidth={8 / d}
          pointerEvents="none"
        />
      </g>
    </g>
  );
}
