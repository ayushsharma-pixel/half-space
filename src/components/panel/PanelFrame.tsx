import type { ReactNode } from "react";

export interface PanelFrameProps {
  children: ReactNode;
  className?: string;
}

export function PanelFrame({ children, className }: PanelFrameProps): ReactNode {
  return (
    <div className={`panel-frame ${className ?? ""}`} role="region" aria-label="Comic panel">
      <div className="screentone" aria-hidden="true" />
      {children}
    </div>
  );
}
