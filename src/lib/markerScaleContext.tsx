import { createContext, useContext, type ReactNode } from "react";

export interface MarkerScale {
  diameterPx: number;
  scale: number;
}

export const MarkerScaleContext = createContext<MarkerScale | null>(null);

export function useMarkerScale(): Required<MarkerScale> {
  const c = useContext(MarkerScaleContext);
  return c ?? { diameterPx: 44, scale: 1 };
}

export function MarkerScaleProvider({
  children,
  value,
}: {
  children: ReactNode;
  value: MarkerScale;
}): ReactNode {
  return <MarkerScaleContext.Provider value={value}>{children}</MarkerScaleContext.Provider>;
}
