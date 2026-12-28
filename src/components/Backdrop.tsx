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

const GROUND = "#0a0b0c";
const SKY = "#14161a";
const MOON = "#e5432d";
const STAND = "#101216";
const STAND_EDGE = "#000";
const CLOUD = "#1e2127";
const BEAM = "#f2efe8";

function crowdPattern(): ReactNode {
  return (
    <pattern
      id="bd-crowd"
      width={4}
      height={4}
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(45)"
    >
      <circle cx={1} cy={1} r={0.5} fill="#f2efe8" opacity={0.35} />
      <circle cx={3} cy={3} r={0.5} fill="#f2efe8" opacity={0.25} />
    </pattern>
  );
}

function standBand(x: number, y: number, w: number, h: number): ReactNode {
  // Silhouette peaks across the width, like the reference.
  const peaks = 8;
  const seg = w / peaks;
  let pts = `${x},${y + h}`;
  for (let i = 0; i <= peaks; i++) {
    const px = x + i * seg;
    const py = y + (i % 2 === 0 ? 0 : h * 0.35);
    pts += ` ${px},${py}`;
  }
  pts += ` ${x + w},${y + h}`;
  return (
    <g className="bd-stand">
      <polygon points={pts} fill={STAND} stroke={STAND_EDGE} strokeWidth={0.14} />
      <polygon points={pts} fill="url(#bd-crowd)" />
    </g>
  );
}

function beamPolygon(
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
    <polygon
      className="bd-detail"
      points={`${x0},${y0} ${x1},${y1} ${x2},${y2} ${x3},${y3}`}
      fill={BEAM}
      opacity={0.06}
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
  const skyH = width * 0.3;
  const standH = width * 0.22;
  const standY = skyH - standH;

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

  if (orient === "horizontal") {
    return (
      <g className="bd-backdrop" aria-hidden="true">
        <defs>{crowdPattern()}</defs>
        <rect x={vbX} y={vbY} width={vbW} height={vbH} fill={GROUND} />
        <rect x={vbX} y={vbY} width={vbW} height={skyH} fill={SKY} />
        <circle
          cx={length * 0.82}
          cy={vbY + width * 0.14}
          r={width * 0.05}
          fill={MOON}
          stroke="#000"
          strokeWidth={0.14}
        />
        <circle
          cx={length * 0.82 + width * 0.025}
          cy={vbY + width * 0.12}
          r={width * 0.045}
          fill={SKY}
        />
        <polygon
          className="bd-detail"
          points={`${length * 0.62},${vbY + width * 0.08} ${length * 0.72},${vbY + width * 0.06} ${length * 0.8},${vbY + width * 0.08} ${length * 0.78},${vbY + width * 0.1} ${length * 0.64},${vbY + width * 0.11}`}
          fill={CLOUD}
          stroke="#000"
          strokeWidth={0.08}
        />
        <rect
          x={length * 0.38}
          y={vbY + width * 0.1}
          width={width * 0.02}
          height={skyH - width * 0.1}
          fill="#000"
          stroke="#f2efe8"
          strokeWidth={0.06}
        />
        <rect
          x={length * 0.38 - width * 0.04}
          y={vbY + width * 0.08}
          width={width * 0.1}
          height={width * 0.03}
          fill="#f2efe8"
          stroke="#000"
          strokeWidth={0.08}
        />
        <rect
          x={length * 0.78}
          y={vbY + width * 0.1}
          width={width * 0.02}
          height={skyH - width * 0.1}
          fill="#000"
          stroke="#f2efe8"
          strokeWidth={0.06}
        />
        <rect
          x={length * 0.78 - width * 0.035}
          y={vbY + width * 0.08}
          width={width * 0.09}
          height={width * 0.03}
          fill="#f2efe8"
          stroke="#000"
          strokeWidth={0.08}
        />
        {standBand(vbX, standY, vbW, standH)}
        {beamPolygon(
          length * 0.38,
          vbY + width * 0.1,
          length * 0.38 + width * 0.1,
          vbY + width * 0.1,
          length * 0.6,
          vbH,
          length * 0.45,
          vbH,
        )}
        {beamPolygon(
          length * 0.78,
          vbY + width * 0.1,
          length * 0.78 + width * 0.09,
          vbY + width * 0.1,
          length * 0.7,
          vbH,
          length * 0.55,
          vbH,
        )}
        {captionNode}
        {speedLineNodes}
      </g>
    );
  }

  return (
    <g className="bd-backdrop" aria-hidden="true">
      <defs>{crowdPattern()}</defs>
      <rect x={vbX} y={vbY} width={vbW} height={vbH} fill={GROUND} />
      <rect x={vbX} y={vbY} width={vbW} height={skyH} fill={SKY} />
      <circle
        cx={length * 0.82}
        cy={vbY + width * 0.14}
        r={width * 0.05}
        fill={MOON}
        stroke="#000"
        strokeWidth={0.14}
      />
      <circle
        cx={length * 0.82 + width * 0.025}
        cy={vbY + width * 0.12}
        r={width * 0.045}
        fill={SKY}
      />
      {standBand(vbX, standY, vbW, standH)}
      {captionNode}
      {speedLineNodes}
    </g>
  );
}
