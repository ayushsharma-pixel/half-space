import type { Scenario } from "./schema";
import { importScenario } from "./edit";

export const SCENARIO_STORAGE_KEY = "half-space-editor-scenario-v2";
export const LEGACY_SCENARIO_KEY = "half-space-editor-scenario-v1";
const STORAGE_VERSION = 2;

interface StoredScenario {
  version: number;
  scenario: Scenario;
}

function parseStored(raw: string): Scenario | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof parsed !== "object" || parsed === null) return null;
  const record = parsed as { version?: unknown; scenario?: unknown };
  if (record.scenario !== undefined) {
    if (record.version !== STORAGE_VERSION) return null;
    return importScenario(JSON.stringify(record.scenario)).scenario;
  }
  // The v1 key stored a bare v2 scenario.
  if (record.version === 2) return importScenario(JSON.stringify(record)).scenario;
  return null;
}

export function loadSavedScenario(): Scenario | null {
  if (typeof window === "undefined") return null;
  try {
    const current = localStorage.getItem(SCENARIO_STORAGE_KEY);
    if (current !== null) return parseStored(current);
    const legacy = localStorage.getItem(LEGACY_SCENARIO_KEY);
    if (legacy === null) return null;
    const scenario = parseStored(legacy);
    if (scenario) saveScenario(scenario);
    return scenario;
  } catch {
    return null;
  }
}

export function saveScenario(scenario: Scenario): void {
  if (typeof window === "undefined") return;
  try {
    const stored: StoredScenario = { version: STORAGE_VERSION, scenario };
    localStorage.setItem(SCENARIO_STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // storage full or blocked: best effort
  }
}
