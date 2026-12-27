import type { ReactNode } from "react";
import { type MarkerStyle } from "@/lib/markerStyle";
import { contrastColor } from "@/lib/geometry";

const SHIRT_PATH = "M -3 0 L -3 4 L -2 5 L 2 5 L 3 4 L 3 0 L 2 -1.5 L 0 -3 L -2 -1.5 Z";
const COLLAR_STRIPE = "M -2 -1.5 L 2 -1.5";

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
  onPointerDown?: (e: React.PointerEvent<SVGGElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<SVGGElement>) => void;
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
  onPointerDown,
  onKeyDown,
  ariaLabel,
  ariaPressed = false,
  interactive = true,
}: MarkerProps): ReactNode {
  const isTeamB = teamId === "B";
  const isShirt = shape === "shirt";
  const showRing = selected || highlighted;

  return (
    <g
      transform={`translate(${x} ${y})`}
      onPointerDown={interactive ? onPointerDown : undefined}
      onKeyDown={interactive ? onKeyDown : undefined}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={ariaLabel}
      aria-pressed={interactive ? ariaPressed : undefined}
      className={interactive ? "cursor-pointer" : undefined}
    >
      <circle r="3" fill="none" pointerEvents="all" />

      {isShirt ? (
        <>
          <path
            d={SHIRT_PATH}
            fill={teamColour}
            stroke={textColour}
            strokeWidth="0.08"
            vectorEffect="non-scaling-stroke"
          />
          {isTeamB && (
            <path
              d={COLLAR_STRIPE}
              fill="none"
              stroke={textColour}
              strokeWidth="0.1"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </>
      ) : (
        <circle
          r="1.6"
          fill={teamColour}
          stroke={textColour}
          strokeWidth="0.08"
          vectorEffect="non-scaling-stroke"
        />
      )}

      {showRing && (
        <circle
          r="2.6"
          fill="none"
          stroke="#fff"
          strokeWidth="0.1"
          vectorEffect="non-scaling-stroke"
        />
      )}

      <text
        x="0"
        y="0.3"
        textAnchor="middle"
        dominantBaseline="central"
        style={{ font: "700 11px var(--font-mono)", fill: textColour }}
        pointerEvents="none"
      >
        {number}
      </text>

      <line
        x1="0"
        y1="0"
        x2={Math.cos(facing) * 2}
        y2={Math.sin(facing) * 2}
        stroke={textColour}
        strokeWidth="0.07"
        vectorEffect="non-scaling-stroke"
        pointerEvents="none"
      />
    </g>
  );
}
