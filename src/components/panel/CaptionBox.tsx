import { useEffect, useRef, useState, type ReactNode } from "react";

export interface CaptionBoxProps {
  tag?: string;
  caption?: string;
}

export function CaptionBox({ tag, caption }: CaptionBoxProps): ReactNode {
  const prev = useRef<string | undefined>(undefined);
  const [announced, setAnnounced] = useState("");

  useEffect(() => {
    if (caption && prev.current !== caption) {
      prev.current = caption;
      setAnnounced(`${tag ?? ""} ${caption}`.trim());
    }
  }, [caption, tag]);

  if (!caption) return null;

  return (
    <>
      <span className="sr-only" aria-live="polite">
        {announced}
      </span>
      <div className="caption-box" aria-hidden="true">
        {tag && (
          <div className="caption-tag">
            <span className="caption-tag-bar" aria-hidden />
            <span className="caption-tag-text">{tag}</span>
          </div>
        )}
        <h3 className="caption-headline">{caption}</h3>
      </div>
    </>
  );
}
