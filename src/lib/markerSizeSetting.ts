const STORAGE_KEY = "half-space-marker-size-v1";
const VERSION = 1;

export type MarkerSize = "small" | "medium" | "large";

const VALID: MarkerSize[] = ["small", "medium", "large"];

export function loadMarkerSize(): MarkerSize {
  if (typeof window === "undefined") return "medium";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return "medium";
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return "medium";
    }
    if (typeof parsed !== "object" || parsed === null) return "medium";
    const rec = parsed as { version?: unknown; value?: unknown };
    if (rec.version !== VERSION) return "medium";
    const v = rec.value;
    if (typeof v !== "string" || !VALID.includes(v as MarkerSize)) return "medium";
    return v as MarkerSize;
  } catch {
    return "medium";
  }
}

export function saveMarkerSize(size: MarkerSize): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, value: size }));
  } catch {
    // best effort
  }
}
