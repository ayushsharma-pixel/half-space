export const MAX_TEAM_SIZE_OPEN = 6;
export const MAX_TEAM_SIZE_SET_PIECE = 11;
export const MAX_ENTITIES = 23;
export const MAX_KEYFRAMES = 200;
export const MAX_BYTES = 1_048_576;
export const SPEED_CEILING = 11;

export const ROLE_SPEED_DEFAULTS = {
  GK: { amber: 6.5, red: 8.0 },
  DEF: { amber: 7.5, red: 9.5 },
  MID: { amber: 7.5, red: 9.5 },
  FWD: { amber: 8.0, red: 10.0 },
  general: { amber: 7.5, red: 9.5 },
} as const;
