import type { ReactNode } from "react";
import { GOAL_DEPTH, goalWidth } from "@/lib/pitch/goals";

interface GoalsProps {
  length: number;
  width: number;
  orient: "horizontal" | "vertical";
}

const POST_WIDTH = 0.5;
const NET_OPACITY = 0.25;
const POST_COLOUR = "#f2efe8";
const FRAME_COLOUR = "#16191c";
const FRAME_STROKE = "#3a4148";

function netLines(x0: number, y0: number, w: number, h: number) {
  const step = 0.5;
  const count = Math.max(2, Math.ceil(Math.max(w, h) / step));
  const lines: ReactNode[] = [];
  for (let i = 0; i <= count; i++) {
    const t = (i * step) / Math.max(w, h);
    lines.push(
      <line
        key={`n${i}a`}
        x1={x0}
        y1={y0 + t * h}
        x2={x0 + w}
        y2={y0}
        stroke={POST_COLOUR}
        strokeWidth={0.08}
        opacity={NET_OPACITY}
        strokeLinecap="round"
      />,
      <line
        key={`n${i}b`}
        x1={x0 + t * w}
        y1={y0}
        x2={x0 + w}
        y2={y0 + h}
        stroke={POST_COLOUR}
        strokeWidth={0.08}
        opacity={NET_OPACITY}
        strokeLinecap="round"
      />,
    );
  }
  return <g aria-hidden="true">{lines}</g>;
}

function backFrame(x: number, y: number, w: number, h: number) {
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
      {netLines(x, y, w, h)}
    </g>
  );
}

function posts(x: number, y: number, w: number, h: number) {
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

  if (orient === "horizontal") {
    return (
      <g aria-label="Goals" aria-hidden="true">
        {backFrame(-d, cy - half, d, g)}
        {posts(-d, cy - half, d, g)}
        {backFrame(length, cy - half, d, g)}
        {posts(length, cy - half, d, g)}
      </g>
    );
  }
  return (
    <g aria-label="Goals" aria-hidden="true">
      {backFrame(cx - half, -d, g, d)}
      {posts(cx - half, -d, g, d)}
      {backFrame(cx - half, length, g, d)}
      {posts(cx - half, length, g, d)}
    </g>
  );
}
