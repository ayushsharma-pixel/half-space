import type { ReactNode } from "react";
import { GOAL_VIEWBOX_MARGIN } from "@/lib/pitch/goals";

interface BackdropProps {
  length: number;
  width: number;
  orient: "horizontal" | "vertical";
  margin?: number;
  caption?: { text: string; tag: string };
  speedLines?: boolean;
}

const SKY = "#121415";
const GROUND = "#0a0b0c";
const STAND = "#1c2126";
const STAND_EDGE = "#242a32";
const MOON = "#e5432d";
const BEAM = "rgba(229, 67, 45, 0.06)";
const INK = "#000";

function crowdPattern(): ReactNode {
  return (
    <pattern
      id="bd-crowd"
      width={4}
      height={4}
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(45)"
    >
      <circle cx={1} cy={1} r={0.5} fill={MOON} opacity={0.35} />
      <circle cx={3} cy={3} r={0.5} fill={MOON} opacity={0.25} />
    </pattern>
  );
}

function stand(x: number, y: number, w: number, h: number): ReactNode {
  return (
    <g className="bd-stand bd-detail">
      <rect x={x} y={y} width={w} height={h} fill={STAND} stroke={INK} strokeWidth={0.14} />
      <rect x={x} y={y} width={w} height={h} fill="url(#bd-crowd)" />
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={STAND_EDGE} strokeWidth={0.08} />
    </g>
  );
}

function beam(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
): ReactNode {
  return (
    <path
      className="bd-beam bd-detail"
      d={`M ${x0} ${y0} L ${x1} ${y1} L ${x2} ${y2} L ${x3} ${y3} Z`}
      fill={BEAM}
    />
  );
}

export function Backdrop({
  length,
  width,
  orient,
  margin = GOAL_VIEWBOX_MARGIN,
  caption,
  speedLines,
}: BackdropProps): ReactNode {
  const M = margin;
  const vbX = -M;
  const vbY = -M;
  const vbW = length + 2 * M;
  const vbH = width + 2 * M;
  const skyH = width * 0.4;
  const standD = width * 0.22;

  let leftStand: ReactNode = null;
  let rightStand: ReactNode = null;
  if (orient === "horizontal") {
    leftStand = stand(vbX, vbY + skyH, standD, vbH - skyH);
    rightStand = stand(vbW - standD, vbY + skyH, standD, vbH - skyH);
  } else {
    leftStand = stand(vbX, vbY, vbW, standD);
    rightStand = stand(vbX, vbH - standD, vbW, standD);
  }

  const speedLineNodes: ReactNode[] = [];
  if (speedLines) {
    for (let i = 0; i < 6; i++) {
      speedLineNodes.push(
        <line
          key={i}
          className="bd-speed-line bd-detail"
          x1={length * 0.25 + i * 4}
          y1={width * 0.3}
          x2={length * 0.25 + i * 4 + 6}
          y2={width * 0.3 - 4}
          stroke={MOON}
          strokeWidth={0.12}
          opacity={0.9}
        />,
      );
    }
  }

  let captionNode: ReactNode = null;
  if (caption) {
    const boxW = length * 0.5;
    const boxH = width * 0.14;
    captionNode = (
      <g className="bd-caption bd-detail">
        <rect
          x={length * 0.25 - boxW / 2}
          y={-M + 1}
          width={boxW}
          height={boxH}
          fill={GROUND}
          stroke={MOON}
          strokeWidth={0.16}
        />
        <line
          x1={length * 0.25 - boxW / 2 + 0.5}
          y1={-M + 1 + boxH * 0.5}
          x2={length * 0.25 - boxW / 2 + 0.5 + boxW * 0.35}
          y2={-M + 1 + boxH * 0.5}
          stroke={MOON}
          strokeWidth={0.14}
        />
        <text
          x={length * 0.5}
          y={-M + 1 + boxH * 0.62}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#f2efe8"
          fontFamily="var(--font-display)"
          fontSize={boxH * 0.5}
          fontWeight="800"
          letterSpacing="0.02em"
        >
          {caption.text}
        </text>
        <text
          x={length * 0.5}
          y={-M + 1 + boxH * 0.62 + boxH * 0.42}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#8a8f94"
          fontFamily="var(--font-sans)"
          fontSize={boxH * 0.28}
          style={{ fontVariantCaps: "small-caps" }}
        >
          {caption.tag}
        </text>
      </g>
    );
  }

  return (
    <g className="bd-backdrop" aria-hidden="true">
      <defs>{crowdPattern()}</defs>
      <rect x={vbX} y={vbY} width={vbW} height={vbH} fill={GROUND} />
      <rect x={vbX} y={vbY} width={vbW} height={skyH} fill={SKY} />
      <circle cx={length * 0.82} cy={vbY + width * 0.14} r={width * 0.05} fill={MOON} />
      {beam(vbX, vbY, length * 0.22, vbY, length * 0.35, vbH, length * 0.12, vbH)}
      {beam(vbW, vbY, length * 0.78, vbY, length * 0.65, vbH, length * 0.88, vbH)}
      {leftStand}
      {rightStand}
      {captionNode}
      {speedLineNodes}
    </g>
  );
}
