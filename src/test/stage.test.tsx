import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render } from "@testing-library/react";
import { Stage } from "@/components/board/Stage";
import { Marker } from "@/components/pitch/Marker";
import { markerDiameter } from "@/lib/markerSize";
import type { ViewBox } from "@/lib/geometry";

const VIEWBOX: ViewBox = { x: 0, y: 0, width: 100, height: 100 };

function mockGetBoundingClientRect(width: number) {
  vi.spyOn(HTMLDivElement.prototype, "getBoundingClientRect").mockImplementation(function () {
    return {
      left: 0,
      top: 0,
      width,
      height: width * 0.75,
      right: width,
      bottom: width * 0.75,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as unknown as DOMRect;
  });
}

describe("Stage marker scaling", () => {
  beforeEach(() => {
    vi.stubGlobal("ResizeObserver", undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders a shirt at 26-44px on-screen width, not the fallback scale", () => {
    const width = 800;
    mockGetBoundingClientRect(width);

    render(
      <Stage viewBox={VIEWBOX}>
        <Marker
          x={50}
          y={50}
          teamId="A"
          teamColour="#E5432D"
          textColour="#ffffff"
          number="10"
          shape="shirt"
          interactive={false}
        />
      </Stage>,
    );

    const scaleG = document.querySelector('g[transform^="scale("]');
    expect(scaleG).not.toBeNull();
    const transform = scaleG!.getAttribute("transform")!;
    const s = Number(transform.match(/scale\(([^)]+)\)/)?.[1]);

    const scale = width / VIEWBOX.width;
    const screenWidth = 6 * s * scale;
    const expected = markerDiameter(width);

    expect(screenWidth).toBeGreaterThanOrEqual(20);
    expect(screenWidth).toBeLessThanOrEqual(56);
    expect(screenWidth).toBeCloseTo(expected);
    // Not the fallback (scale=1) which would produce a huge shirt.
    expect(s).not.toBeCloseTo(44 / 6);
  });
});
