import { lineStrokeWidth } from "@/lib/markerSize";

export const PITCH_FILL = "#1e252b";
export const PITCH_LINE = "#f2efe8";
export const PITCH_LINE_OPACITY = 0.85;
const SHOW_PENALTY_MIN_LENGTH = 60;
const SHOW_PENALTY_MIN_WIDTH = 40;

export function pitchStrokeWidth(scale: number): number {
  return lineStrokeWidth(scale);
}

export function showPenalty(length: number, width: number): boolean {
  return length >= SHOW_PENALTY_MIN_LENGTH && width >= SHOW_PENALTY_MIN_WIDTH;
}
