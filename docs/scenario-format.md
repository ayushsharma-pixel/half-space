# Scenario format v2

Coordinates are metres. Origin is the top-left of the pitch, x grows to the right, y grows downward. Angles: 0 rad points along +x and increases clockwise on screen.

## Top level

- `version: 2`, `title`.
- `pitch`: `{ length, width }`. Presets: mini 40x30 (default), small-sided 60x40, half 52.5x68, full 105x68. Bounds: length 20 to 105, width 15 to 68.
- `teams`: id, name, colour, `attacks: left | right`, optional marker `shape`.
- `players`: id, team, label, shirt number, optional `role: GK | DEF | MID | FWD`.
- `keyframes`: `{ t, players: [{ id, x, y }], ball: { x, y, z? } }`. Strict: every keyframe lists every player. Times strictly increase. Positions stay inside the pitch. Ball height `z` is 0 to 30 metres and is ignored by the 2D view.
- Limits: `MAX_TEAM_SIZE_OPEN = 6`, `MAX_TEAM_SIZE_SET_PIECE = 11`. At most 23 entities including the ball, 200 keyframes, 1 MB. The size check runs on bytes before parsing.
- Optional `speedLimits` per role: `{ amber, red }` in m/s with 0 < amber < red <= 11.

## Set pieces (all optional)

- `setPiece { type: corner | freeKick, attackingTeam, side?, restartAt }`
- `events [{ t, type: delivery | touch | header | shot, playerId, to? }]`
- `marking [{ defenderId, targetPlayerId | zone }]`
- `wall { playerIds, distance }` (default 9.15 m, a setting)
- `view: full | attackingHalf`. A set-piece scenario requires the half or full pitch.

## Explainer mode (format v2.1, optional per-keyframe fields)

- `caption` (max 80 chars)
- `tag` (max 30 chars)
- `highlight` (playerId)
- `links` (max 12): `[{ from, to, style: solid | dashed | broken }]`
- `zones` (max 6): `[{ x, y, width, height, label, kind: space | danger }]`
- `sfx` (max 12 chars): a sound-effect word shown briefly when the keyframe becomes current.

Annotations apply from their keyframe until the next one. All ids must exist and shapes stay inside the pitch.

## Example

See `src/lib/scenario/example.ts` for the built-in illustrative 2v2 pressing-trap example.

## Validation

Validated with Zod (`ScenarioSchema`, `src/lib/scenario/schema.ts`) plus the pure checks in `validateScenario` / `validateExplainerFields`.
