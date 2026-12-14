export interface LayoutPlayer { x: number; y: number; }

export function generateLayout(teamSize: number, side: "left" | "right", pitch: { length: number; width: number }): LayoutPlayer[] {
  const out: LayoutPlayer[] = [];
  const attackRight = side === "right";
  const midY = pitch.width / 2;
  const baseX = attackRight ? pitch.length * 0.25 : pitch.length * 0.75;
  const spacing = pitch.width / (teamSize + 1);
  for (let i = 0; i < teamSize; i++) {
    out.push({ x: baseX, y: spacing * (i + 1) });
  }
  return out;
}