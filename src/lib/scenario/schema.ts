import z from "zod";
import { MAX_BYTES } from "./constants";

const PitchSchema = z.object({
  length: z.number().min(20).max(105),
  width: z.number().min(15).max(68),
});

const TeamSchema = z.object({
  id: z.string(),
  name: z.string(),
  colour: z.string(),
  attacks: z.enum(["left", "right"]),
  shape: z.string().optional(),
});

const PlayerSchema = z.object({
  id: z.string(),
  team: z.string(),
  label: z.string(),
  number: z.number().int(),
  role: z.enum(["GK", "DEF", "MID", "FWD"]).optional(),
});

const KeyframePlayerSchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
});

const BallSchema = z.object({
  x: z.number(),
  y: z.number(),
  z: z.number().min(0).max(30).optional(),
});

const LinkSchema = z.object({
  from: z.string(),
  to: z.string(),
  style: z.enum(["solid", "dashed", "broken"]),
});

const ZoneSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
  label: z.string(),
  kind: z.enum(["space", "danger"]),
});

const KeyframeSchema = z.object({
  t: z.number(),
  players: z.array(KeyframePlayerSchema),
  ball: BallSchema,
  caption: z.string().max(80).optional(),
  tag: z.string().max(30).optional(),
  highlight: z.string().optional(),
  links: z.array(LinkSchema).max(12).optional(),
  zones: z.array(ZoneSchema).max(6).optional(),
});

const SpeedLimitsSchema = z.object({
  amber: z.number().positive(),
  red: z.number().positive(),
});

const SetPieceSchema = z.object({
  type: z.enum(["corner", "freeKick"]),
  attackingTeam: z.string(),
  side: z.string().optional(),
  restartAt: z.number(),
});

const EventSchema = z.object({
  t: z.number(),
  type: z.enum(["delivery", "touch", "header", "shot"]),
  playerId: z.string(),
  to: z.object({ x: z.number(), y: z.number() }).optional(),
});

const MarkingSchema = z.object({
  defenderId: z.string(),
  targetPlayerId: z.string().optional(),
  zone: z.string().optional(),
});

const WallSchema = z.object({
  playerIds: z.array(z.string()),
  distance: z.number().default(9.15),
});

export const ScenarioSchema = z.object({
  version: z.literal(2),
  title: z.string(),
  pitch: PitchSchema,
  teams: z.array(TeamSchema),
  players: z.array(PlayerSchema),
  keyframes: z.array(KeyframeSchema),
  speedLimits: z.record(SpeedLimitsSchema).optional(),
  setPiece: SetPieceSchema.optional(),
  events: z.array(EventSchema).optional(),
  marking: z.array(MarkingSchema).optional(),
  wall: WallSchema.optional(),
  view: z.enum(["full", "attackingHalf"]).optional(),
});

export type Scenario = z.infer<typeof ScenarioSchema>;

export type Keyframe = z.infer<typeof KeyframeSchema>;
export type Link = z.infer<typeof LinkSchema>;
export type Zone = z.infer<typeof ZoneSchema>;

export function validateExplainerFields(scenario: Scenario): string[] {
  const errors: string[] = [];
  const playerIds = new Set(scenario.players.map((p) => p.id));

  for (const kf of scenario.keyframes) {
    if (kf.highlight && !playerIds.has(kf.highlight)) {
      errors.push(`keyframe ${kf.t}: highlight references unknown player ${kf.highlight}`);
    }
    if (kf.links) {
      for (const link of kf.links) {
        if (!playerIds.has(link.from)) {
          errors.push(`keyframe ${kf.t}: link from unknown player ${link.from}`);
        }
        if (!playerIds.has(link.to)) {
          errors.push(`keyframe ${kf.t}: link to unknown player ${link.to}`);
        }
      }
    }
    if (kf.zones) {
      for (const zone of kf.zones) {
        if (
          zone.x < 0 ||
          zone.y < 0 ||
          zone.x + zone.width > scenario.pitch.length ||
          zone.y + zone.height > scenario.pitch.width
        ) {
          errors.push(`keyframe ${kf.t}: zone ${zone.label} outside pitch`);
        }
      }
    }
  }
  return errors;
}

export function checkScenarioSize(bytes: number): void {
  if (bytes > MAX_BYTES) throw new Error("scenario too large");
}
