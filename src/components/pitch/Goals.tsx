import type { ReactNode } from "react";
import { GOAL_DEPTH, goalWidth } from "@/lib/pitch/goals";

interface GoalsProps {
  length: number;
  width: number;
  orient: "horizontal" | "vertical";
}

const POST_WIDTH = 0.5;
const POST_COLOUR = "#f2efe8";
const FRAME_COLOUR = "#16191c";
const FRAME_STROKE = "#3a4148";
const NET_TILE = 0.35; // metres
const NET_ID = "gs-goal-net";

function goalNet(): ReactNode {
  return (
    <pattern
      id={NET_ID}
      width={NET_TILE}
      height={NET_TILE}
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(45)"
    >
      <path
        d={`M 0 ${NET_TILE} L ${NET_TILE} 0`}
        stroke="#f2efe8"
        strokeWidth={0.06}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        opacity={0.5}
        fill="none"
      />
    </pattern>
  );
}

function backFrame(x: number, y: number, w: number, h: number): ReactNode {
  return (
    <g aria-hidden="true">
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill={FRAME_COLOUR}
        stroke={FRAME_STROKE}
        strokeWidth={0.1}
      />
      <rect x={x} y={y} width={w} height={h} fill={`url(#${NET_ID})`} />
    </g>
  );
}

function posts(x: number, y: number, w: number, h: number): ReactNode {
  return (
    <g aria-hidden="true">
      <rect x={x} y={y} width={w} height={POST_WIDTH} fill={POST_COLOUR} />
      <rect x={x} y={y + h - POST_WIDTH} width={w} height={POST_WIDTH} fill={POST_COLOUR} />
    </g>
  );
}

export function Goals({ length, width, orient }: GoalsProps): ReactNode {
  const g = goalWidth(width);
  const d = GOAL_DEPTH;
  const cx = length / 2;
  const cy = width / 2;
  const half = g / 2;

  return (
    <g aria-label="Goals" aria-hidden="true">
      <defs>{goalNet()}</defs>
      {orient === "horizontal" ? (
        <>
          <g>
            {backFrame(-d, cy - half, d, g)}
            {posts(-d, cy - half, d, g)}
          </g>
          <g>
            {backFrame(length, cy - half, d, g)}
            {posts(length, cy - half, d, g)}
          </g>
        </>
      ) : (
        <>
          <g>
            {backFrame(cx - half, -d, g, d)}
            {posts(cx - half, -d, g, d)}
          </g>
          <g>
            {backFrame(cx - half, length, g, d)}
            {posts(cx - half, length, g, d)}
          </g>
        </>
      )}
    </g>
  );
}
