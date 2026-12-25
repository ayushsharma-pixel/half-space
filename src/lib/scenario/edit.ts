import type { Scenario, Keyframe } from "./schema";
import { sampleScenario } from "./sample";
import { ScenarioSchema, checkScenarioSize } from "./schema";

export const DRAG_TOLERANCE = 0.05;
export const MAX_HISTORY = 50;
export const MIN_KEYFRAMES = 2;

const MIN_KEYFRAMES_CONST = 2;

function clampPos(
  x: number,
  y: number,
  pitch: { length: number; width: number },
): { x: number; y: number } {
  return {
    x: Math.max(0, Math.min(pitch.length, x)),
    y: Math.max(0, Math.min(pitch.width, y)),
  };
}

export function findKeyframeIndex(keyframes: Keyframe[], t: number): number | undefined {
  const i = keyframes.findIndex((kf) => Math.abs(kf.t - t) <= DRAG_TOLERANCE);
  return i < 0 ? undefined : i;
}

function sampledAt(scenario: Scenario, t: number) {
  const s = sampleScenario(scenario, t);
  const players = new Map<string, { x: number; y: number }>();
  for (const p of s.players) players.set(p.id, { x: p.x, y: p.y });
  return { players, ball: { x: s.ball.x, y: s.ball.y, z: s.ball.z } };
}

export function dragEntity(
  scenario: Scenario,
  entityId: string,
  x: number,
  y: number,
  time: number,
): Scenario {
  const { x: cx, y: cy } = clampPos(x, y, scenario.pitch);
  const kfs = [...scenario.keyframes];
  const idx = findKeyframeIndex(kfs, time);
  if (idx !== undefined) {
    const kf = { ...kfs[idx] };
    if (entityId === "ball") {
      kf.ball = { ...kf.ball, x: cx, y: cy };
    } else {
      kf.players = kf.players.map((p) => (p.id === entityId ? { ...p, x: cx, y: cy } : p));
    }
    kfs[idx] = kf;
    return { ...scenario, keyframes: kfs };
  }
  const { players, ball } = sampledAt(scenario, time);
  const kf: Keyframe = {
    t: time,
    players: scenario.players.map((pl) => ({
      id: pl.id,
      ...(players.get(pl.id) ?? { x: 0, y: 0 }),
    })),
    ball: { x: ball.x, y: ball.y, z: ball.z },
  };
  if (entityId === "ball") {
    kf.ball = { ...kf.ball, x: cx, y: cy };
  } else {
    kf.players = kf.players.map((p) => (p.id === entityId ? { ...p, x: cx, y: cy } : p));
  }
  kfs.push(kf);
  kfs.sort((a, b) => a.t - b.t);
  return { ...scenario, keyframes: kfs };
}

export function addKeyframe(scenario: Scenario, t: number): Scenario {
  const kfs = [...scenario.keyframes];
  if (kfs.some((kf) => Math.abs(kf.t - t) <= DRAG_TOLERANCE)) return scenario;
  const { players, ball } = sampledAt(scenario, t);
  const kf: Keyframe = {
    t,
    players: scenario.players.map((pl) => ({
      id: pl.id,
      ...(players.get(pl.id) ?? { x: 0, y: 0 }),
    })),
    ball: { x: ball.x, y: ball.y, z: ball.z },
  };
  kfs.push(kf);
  kfs.sort((a, b) => a.t - b.t);
  return { ...scenario, keyframes: kfs };
}

export function duplicateKeyframe(scenario: Scenario, index: number): Scenario {
  const kfs = [...scenario.keyframes];
  if (index < 0 || index >= kfs.length) return scenario;
  const src = kfs[index];
  const next = kfs[index + 1];
  let newT = src.t + 0.1;
  if (next !== undefined && newT >= next.t) newT = next.t - 0.01;
  if (newT <= src.t) newT = src.t + 0.01;
  const dup = { ...src, t: newT };
  kfs.splice(index + 1, 0, dup);
  return { ...scenario, keyframes: kfs };
}

export function deleteKeyframe(scenario: Scenario, index: number): Scenario {
  const kfs = [...scenario.keyframes];
  if (kfs.length <= MIN_KEYFRAMES_CONST) return scenario;
  if (index < 0 || index >= kfs.length) return scenario;
  kfs.splice(index, 1);
  return { ...scenario, keyframes: kfs };
}

export interface SetTimeResult {
  scenario: Scenario;
  error: string | null;
}

export function setKeyframeTime(scenario: Scenario, index: number, t: number): SetTimeResult {
  const kfs = [...scenario.keyframes];
  if (index < 0 || index >= kfs.length) return { scenario, error: "invalid keyframe index" };
  const prev = kfs[index - 1];
  const next = kfs[index + 1];
  if (prev !== undefined && t <= prev.t) {
    return { scenario, error: "time must be after the previous keyframe" };
  }
  if (next !== undefined && t >= next.t) {
    return { scenario, error: "time must be before the next keyframe" };
  }
  const kf = { ...kfs[index], t };
  kfs[index] = kf;
  return { scenario: { ...scenario, keyframes: kfs }, error: null };
}

export interface CaptionResult {
  scenario: Scenario;
  error: string | null;
}

export function setCaption(scenario: Scenario, index: number, caption: string): CaptionResult {
  if (caption.length > 80) {
    return { scenario, error: "caption must be 80 characters or fewer" };
  }
  const kfs = [...scenario.keyframes];
  if (index < 0 || index >= kfs.length) return { scenario, error: "invalid keyframe index" };
  const kf = { ...kfs[index], caption: caption || undefined };
  kfs[index] = kf;
  return { scenario: { ...scenario, keyframes: kfs }, error: null };
}

export function setTag(scenario: Scenario, index: number, tag: string): CaptionResult {
  if (tag.length > 30) {
    return { scenario, error: "tag must be 30 characters or fewer" };
  }
  const kfs = [...scenario.keyframes];
  if (index < 0 || index >= kfs.length) return { scenario, error: "invalid keyframe index" };
  const kf = { ...kfs[index], tag: tag || undefined };
  kfs[index] = kf;
  return { scenario: { ...scenario, keyframes: kfs }, error: null };
}

export function setHighlight(
  scenario: Scenario,
  index: number,
  playerId: string | undefined,
): CaptionResult {
  const kfs = [...scenario.keyframes];
  if (index < 0 || index >= kfs.length) return { scenario, error: "invalid keyframe index" };
  const kf = { ...kfs[index], highlight: playerId };
  kfs[index] = kf;
  return { scenario: { ...scenario, keyframes: kfs }, error: null };
}

export interface History {
  past: Scenario[];
  future: Scenario[];
  present: Scenario;
}

export function createHistory(present: Scenario): History {
  return { past: [], future: [], present };
}

export function historyPush(history: History, present: Scenario): History {
  const past = [...history.past, history.present].slice(-MAX_HISTORY);
  return { past, future: [], present };
}

export function historyUndo(history: History): { history: History; present: Scenario } | null {
  if (history.past.length === 0) return null;
  const previous = history.past[history.past.length - 1];
  const past = history.past.slice(0, -1);
  const future = [history.present, ...history.future].slice(-MAX_HISTORY);
  return { history: { past, future, present: previous }, present: previous };
}

export function historyRedo(history: History): { history: History; present: Scenario } | null {
  if (history.future.length === 0) return null;
  const next = history.future[0];
  const past = [...history.past, history.present].slice(-MAX_HISTORY);
  const future = history.future.slice(1);
  return { history: { past, future, present: next }, present: next };
}

export function canUndo(history: History): boolean {
  return history.past.length > 0;
}

export function canRedo(history: History): boolean {
  return history.future.length > 0;
}

export function exportScenario(scenario: Scenario): string {
  return JSON.stringify(scenario, null, 2);
}

export interface ImportResult {
  scenario: Scenario | null;
  errors: string[];
}

export function importScenario(json: string): ImportResult {
  try {
    checkScenarioSize(new TextEncoder().encode(json).length);
  } catch (e) {
    return { scenario: null, errors: [(e as Error).message] };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { scenario: null, errors: ["invalid JSON"] };
  }
  const result = ScenarioSchema.safeParse(parsed);
  if (!result.success) {
    const errs = result.error.issues
      .slice(0, 5)
      .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`);
    return { scenario: null, errors: errs };
  }
  return { scenario: result.data, errors: [] };
}
