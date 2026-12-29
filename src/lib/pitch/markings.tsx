import type { ReactNode } from "react";
import { PITCH_LINE, PITCH_LINE_OPACITY, showPenalty } from "@/lib/pitch/markingsStyle";
import { pxToUnits } from "@/lib/stageScale";

export interface PitchMarkingsProps {
  length: number;
  width: number;
  strokeWidth: number;
  pxPerUnit?: number;
}

export function PitchMarkings({
  length,
  width,
  strokeWidth,
  pxPerUnit = 1,
}: PitchMarkingsProps): ReactNode {
  const spotR = pxToUnits(3, pxPerUnit);
  return (
    <g stroke={PITCH_LINE} strokeOpacity={PITCH_LINE_OPACITY} strokeWidth={strokeWidth} fill="none">
      <line x1={0} y1={width / 2} x2={length} y2={width / 2} />
      <circle cx={length / 2} cy={width / 2} r={9.15} />
      <circle cx={length / 2} cy={width / 2} r={spotR} className="fill-pitch-line" />
      {showPenalty(length, width) && (
        <>
          {[0, width].map((gy) => {
            const dir = gy === 0 ? 1 : -1;
            return (
              <g key={gy}>
                <rect
                  x={length / 2 - 16.5}
                  y={gy === 0 ? 0 : width - 16.5}
                  width={33}
                  height={16.5}
                />
                <rect x={length / 2 - 5.5} y={gy === 0 ? 0 : width - 5.5} width={11} height={5.5} />
                <circle cx={length / 2} cy={gy + dir * 11} r={spotR} className="fill-pitch-line" />
                <path
                  d={`M ${length / 2 - 7.3} ${gy + dir * 16.5} A 9.15 9.15 0 0 ${
                    gy === 0 ? 0 : 1
                  } ${length / 2 + 7.3} ${gy + dir * 16.5}`}
                />
              </g>
            );
          })}
        </>
      )}
    </g>
  );
}
