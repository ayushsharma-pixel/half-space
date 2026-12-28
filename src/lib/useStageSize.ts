import type { ViewBox } from "@/lib/geometry";
import { useEffect, useRef, useState } from "react";

export function useStageSize(viewBox: ViewBox) {
  const [width, setWidth] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") {
      if (el) setWidth(el.getBoundingClientRect().width);
      return;
    }
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) setWidth(e.contentRect.width);
    });
    ro.observe(el);
    setWidth(el.getBoundingClientRect().width);
    return () => ro.disconnect();
  }, []);

  const scale = width > 0 ? width / viewBox.width : 0;
  return { ref, width, scale };
}
