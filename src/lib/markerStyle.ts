const STORAGE_KEY = "half-space-marker-style-v1";
export type MarkerStyle = "shirt" | "circle";

export function getStoredMarkerStyle(): MarkerStyle {
  if (typeof window === "undefined") return "shirt";
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "circle" ? "circle" : "shirt";
  } catch {
    return "shirt";
  }
}

export function saveMarkerStyle(style: MarkerStyle): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, style);
  } catch {
    return;
  }
}
