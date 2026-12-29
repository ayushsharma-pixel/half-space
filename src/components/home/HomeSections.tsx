import { Marker, markerNumberColour } from "@/components/pitch/Marker";
import { useStageSize } from "@/lib/useStageSize";
import { markerDiameter } from "@/lib/markerSize";

interface IllustrationProps {
  className?: string;
}

const RED = "#E5432D";
const BLUE = "#4DA3FF";

function pitchLines() {
  return (
    <>
      <rect
        x={0}
        y={0}
        width={40}
        height={30}
        className="stroke-pitch-line"
        strokeWidth={0.3}
        fill="none"
      />
      <line x1={20} y1={0} x2={20} y2={30} className="stroke-pitch-line" strokeWidth={0.3} />
    </>
  );
}

export function BoardIllustration({ className }: IllustrationProps) {
  const { ref, width, scale } = useStageSize({ x: 0, y: 0, width: 40, height: 30 });
  const diameterPx = width > 0 ? markerDiameter(width) : 44;
  return (
    <div ref={ref} className="w-full h-full">
      <svg
        viewBox="0 0 40 30"
        className={className}
        role="img"
        aria-label="Board showing replay and edit modes"
      >
        {pitchLines()}
        <line x1={12} y1={24} x2={12} y2={24} />
        <Marker
          x={10}
          y={12}
          teamId="A"
          teamColour={RED}
          textColour={markerNumberColour(RED)}
          number="1"
          shape="shirt"
          facing={0}
          interactive={false}
          diameterPx={diameterPx}
          scale={scale}
        />
        <Marker
          x={14}
          y={12}
          teamId="A"
          teamColour={RED}
          textColour={markerNumberColour(RED)}
          number="2"
          shape="shirt"
          facing={0}
          interactive={false}
          diameterPx={diameterPx}
          scale={scale}
        />
        <Marker
          x={30}
          y={12}
          teamId="B"
          teamColour={BLUE}
          textColour={markerNumberColour(BLUE)}
          number="1"
          shape="shirt"
          facing={0}
          interactive={false}
          diameterPx={diameterPx}
          scale={scale}
        />
        <Marker
          x={26}
          y={12}
          teamId="B"
          teamColour={BLUE}
          textColour={markerNumberColour(BLUE)}
          number="2"
          shape="shirt"
          facing={0}
          interactive={false}
          diameterPx={diameterPx}
          scale={scale}
        />
        <line
          x1={20}
          y1={28}
          x2={32}
          y2={28}
          className="stroke-pitch-line"
          strokeWidth={0.3}
          strokeDasharray="2 1"
        />
        <line x1={24} y1={28} x2={24} y2={24} stroke="#E5432D" strokeWidth={0.3} />
      </svg>
    </div>
  );
}

export function ExplainerIllustration({ className }: IllustrationProps) {
  const { ref, width, scale } = useStageSize({ x: 0, y: 0, width: 40, height: 30 });
  const diameterPx = width > 0 ? markerDiameter(width) : 44;
  return (
    <div ref={ref} className="w-full h-full">
      <svg
        viewBox="0 0 40 30"
        className={className}
        role="img"
        aria-label="Explainer captions over a pitch"
      >
        {pitchLines()}
        <Marker
          x={12}
          y={12}
          teamId="A"
          teamColour={RED}
          textColour={markerNumberColour(RED)}
          number="9"
          shape="shirt"
          facing={0}
          interactive={false}
          highlighted
          diameterPx={diameterPx}
          scale={scale}
        />
        <Marker
          x={20}
          y={16}
          teamId="B"
          teamColour={BLUE}
          textColour={markerNumberColour(BLUE)}
          number="4"
          shape="shirt"
          facing={0}
          interactive={false}
          diameterPx={diameterPx}
          scale={scale}
        />
        <line
          x1={12}
          y1={12}
          x2={20}
          y2={16}
          stroke={RED}
          strokeWidth={0.18}
          strokeDasharray="1 1"
          vectorEffect="non-scaling-stroke"
        />
        <rect
          x={14}
          y={22}
          width={18}
          height={6}
          fill="#121415"
          stroke={RED}
          strokeWidth={0.15}
          rx={1}
        />
        <text
          x={23}
          y={25}
          textAnchor="middle"
          fontSize={2}
          fill="#F2EFE8"
          fontFamily="var(--font-mono)"
        >
          Trap zone
        </text>
      </svg>
    </div>
  );
}

export function LabIllustration({ className }: IllustrationProps) {
  const { ref, width, scale } = useStageSize({ x: 0, y: 0, width: 40, height: 30 });
  const diameterPx = width > 0 ? markerDiameter(width) : 44;
  return (
    <div ref={ref} className="w-full h-full">
      <svg viewBox="0 0 40 30" className={className} role="img" aria-label="Tactical Lab formation">
        {pitchLines()}
        <Marker
          x={20}
          y={5}
          teamId="A"
          teamColour={RED}
          textColour={markerNumberColour(RED)}
          number="1"
          shape="shirt"
          facing={0}
          interactive={false}
          diameterPx={diameterPx}
          scale={scale}
        />
        <Marker
          x={14}
          y={12}
          teamId="A"
          teamColour={RED}
          textColour={markerNumberColour(RED)}
          number="3"
          shape="shirt"
          facing={0}
          interactive={false}
          diameterPx={diameterPx}
          scale={scale}
        />
        <Marker
          x={26}
          y={12}
          teamId="A"
          teamColour={RED}
          textColour={markerNumberColour(RED)}
          number="4"
          shape="shirt"
          facing={0}
          interactive={false}
          diameterPx={diameterPx}
          scale={scale}
        />
        <Marker
          x={20}
          y={15}
          teamId="A"
          teamColour={RED}
          textColour={markerNumberColour(RED)}
          number="5"
          shape="shirt"
          facing={0}
          interactive={false}
          diameterPx={diameterPx}
          scale={scale}
        />
        <Marker
          x={20}
          y={22}
          teamId="A"
          teamColour={RED}
          textColour={markerNumberColour(RED)}
          number="9"
          shape="shirt"
          facing={0}
          interactive={false}
          diameterPx={diameterPx}
          scale={scale}
        />
        <Marker
          x={10}
          y={18}
          teamId="A"
          teamColour={RED}
          textColour={markerNumberColour(RED)}
          number="7"
          shape="shirt"
          facing={0}
          interactive={false}
          diameterPx={diameterPx}
          scale={scale}
        />
        <Marker
          x={30}
          y={18}
          teamId="A"
          teamColour={RED}
          textColour={markerNumberColour(RED)}
          number="11"
          shape="shirt"
          facing={0}
          interactive={false}
          diameterPx={diameterPx}
          scale={scale}
        />
      </svg>
    </div>
  );
}
