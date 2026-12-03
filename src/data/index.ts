import {
  clubs,
  clubsById,
  getClubById,
  getClubsByLeague,
  getChampionsLeagueClubs,
  getUclOnlyClubs,
  getLeagueCounts,
  getUnverifiedClubs,
  SEASON_PAGE_COUNTS,
  CHAMPIONS_LEAGUE_CLUB_COUNT,
  UCL_ONLY_CLUBS,
  LEAGUES,
  LEAGUE_COUNTRY,
  type Club,
  type LeagueName,
} from "./clubs";

import { players, playersById, canPlayPosition, type Player, type PlayerPosition } from "./players";

export {
  players,
  playersById,
  positions,
  getPlayerById,
  getPlayersByPosition,
  canPlayPosition,
  type Player,
  type PlayerPosition,
} from "./players";

export {
  clubs,
  clubsById,
  getClubById,
  getClubsByLeague,
  getChampionsLeagueClubs,
  getUclOnlyClubs,
  getLeagueCounts,
  getUnverifiedClubs,
  SEASON_PAGE_COUNTS,
  CHAMPIONS_LEAGUE_CLUB_COUNT,
  generatedAt,
  dataSource,
  UCL_ONLY_CLUBS,
  LEAGUES,
  LEAGUE_COUNTRY,
  type Club,
  type LeagueName,
} from "./clubs";

const STORAGE_KEY = "half-space-dream-xi-squad";

export type Squad = Record<string, string>;

export interface SquadValidation {
  valid: boolean;
  errors: string[];
  counts: Record<string, number>;
  missing: string[];
}

export function loadStoredSquad(): Squad | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Squad;
  } catch {
    return null;
  }
}

export function saveSquad(squad: Squad): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(squad));
  } catch {
    // localStorage may be blocked in private mode; ignore silently.
  }
}

export function clearStoredSquad(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function validateSquad(
  squad: Squad,
  slots: { id: string; position: string }[],
): SquadValidation {
  const errors: string[] = [];
  const counts: Record<string, number> = {};
  const used = new Set<string>();

  for (const slot of slots) {
    const playerId = squad[slot.id];
    if (!playerId) continue;

    const player = playersById.get(playerId);
    if (!player) continue;

    if (used.has(playerId)) {
      errors.push(`Duplicate player: ${player.name} is assigned to multiple slots`);
    }
    used.add(playerId);

    const slotPos = slotPosition(slot.id);
    if (slotPos && !canPlayPosition(player, slotPos)) {
      errors.push(
        `Wrong position: ${player.name} (${player.primaryPosition}) cannot play ${slotPos}`,
      );
    }

    const pos = slotPos ?? player.primaryPosition;
    counts[pos] = (counts[pos] || 0) + 1;
  }

  const gkCount = counts["GK"] || 0;
  if (gkCount === 0) {
    errors.push("Squad must have exactly one goalkeeper");
  } else if (gkCount > 1) {
    errors.push("Squad must have exactly one goalkeeper");
  }

  const missing: string[] = [];
  for (const slot of slots) {
    const pos = playerPrimaryPositionForSlot(slot.id);
    if (pos && !counts[pos]) {
      missing.push(`${SLOT_LABELS[slot.id] ?? slot.id} (${pos})`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    counts,
    missing,
  };
}

const SLOT_LABELS: Record<string, string> = {
  gk: "GK",
  lb: "LB",
  lcb: "CB",
  rcb: "CB",
  rb: "RB",
  lcm: "CM",
  cdm: "CDM",
  rcm: "CM",
  ldm: "CDM",
  rdm: "CDM",
  lam: "CAM",
  cam: "CAM",
  ram: "CAM",
  lw: "LW",
  st: "ST",
  rw: "RW",
  lwb: "LB",
  rwb: "RB",
  cb: "CB",
  lst: "ST",
  rst: "ST",
};

const SLOT_POSITION: Record<string, PlayerPosition> = {
  gk: "GK",
  lb: "LB",
  lwb: "LB",
  lcb: "CB",
  rcb: "CB",
  cb: "CB",
  rb: "RB",
  rwb: "RB",
  cdm: "CDM",
  ldm: "CDM",
  rdm: "CDM",
  cm: "CM",
  lcm: "CM",
  rcm: "CM",
  cam: "CAM",
  lam: "CAM",
  ram: "CAM",
  lw: "LW",
  rw: "RW",
  st: "ST",
  lst: "ST",
  rst: "ST",
};

export function slotPosition(slotId: string): PlayerPosition | undefined {
  return SLOT_POSITION[slotId];
}

export function playerPrimaryPositionForSlot(slotId: string): PlayerPosition | undefined {
  return SLOT_POSITION[slotId];
}

export function compatiblePlayersForSlot(slotId: string): Player[] {
  const slotPos = SLOT_POSITION[slotId];
  if (!slotPos) return [];
  return players.filter((p) => canPlayPosition(p, slotPos));
}

export function migrateSquadOnFormationChange(
  oldSquad: Squad,
  oldSlots: { id: string; position: string }[],
  newSlots: { id: string; position: string }[],
): Squad {
  const newSquad: Squad = {};
  const usedOldSlots = new Set<string>();

  for (const newSlot of newSlots) {
    const newPos = SLOT_POSITION[newSlot.id];
    if (!newPos) continue;

    const oldSlot = oldSlots.find(
      (s) => !usedOldSlots.has(s.id) && SLOT_POSITION[s.id] === newPos && oldSquad[s.id],
    );
    if (oldSlot) {
      usedOldSlots.add(oldSlot.id);
      newSquad[newSlot.id] = oldSquad[oldSlot.id];
    }
  }

  return newSquad;
}
