export interface LayoutPlayer {
  x: number;
  y: number;
  facing: number;
}

export function generateLayout(
  teamSize: number,
  side: "left" | "right",
  pitch: { length: number; width: number },
): LayoutPlayer[] {
  const out: LayoutPlayer[] = [];
  const attackRight = side === "right";
  const baseX = attackRight ? pitch.length * 0.25 : pitch.length * 0.75;
  const spacing = pitch.width / (teamSize + 1);
  const facing = attackRight ? 0 : Math.PI;
  for (let i = 0; i < teamSize; i++) {
    out.push({ x: baseX, y: spacing * (i + 1), facing });
  }
  return out;
}
