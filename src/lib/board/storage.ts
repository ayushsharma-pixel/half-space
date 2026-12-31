import { isValid } from "./model";
import type { Board } from "./model";
import { STORAGE_KEY } from "./constants";

function available(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

export function loadBoard(): Board | null {
  if (!available()) return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (isValid(d)) return d;
    return null;
  } catch {
    return null;
  }
}

export function saveBoard(board: Board): void {
  if (!available()) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
  } catch {
    // best effort
  }
}
