export const GOAL_STANDARD_WIDTH = 7.32;
export const GOAL_REFERENCE_PITCH_WIDTH = 44;
export const MIN_GOAL_WIDTH = 2;
export const GOAL_DEPTH = 2;
export const GOAL_VIEWBOX_MARGIN = 4;

/**
 * Goal width in metres, scaled to the pitch width.
 *
 * A full-size 7.32 m goal applies to pitches at least 44 m wide. Below that
 * the goal scales proportionally so it never dominates a small pitch, with a
 * documented minimum of 2 m so a goal is still recognisable.
 */
export function goalWidth(pitchWidth: number): number {
  if (pitchWidth >= GOAL_REFERENCE_PITCH_WIDTH) return GOAL_STANDARD_WIDTH;
  return Math.max(MIN_GOAL_WIDTH, (GOAL_STANDARD_WIDTH * pitchWidth) / GOAL_REFERENCE_PITCH_WIDTH);
}
