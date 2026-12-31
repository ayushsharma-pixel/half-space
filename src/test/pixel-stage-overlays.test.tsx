import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { PixelStage } from "@/components/stage/PixelStage";
import { exampleScenario } from "@/lib/scenario/example";
import { tiltProject } from "@/lib/explainer";

const NOOP = () => {};

function baseProps(overrides: Record<string, unknown> = {}) {
  return {
    scenario: exampleScenario,
    time: 0,
    teamColours: { A: "#E5432D", B: "#4DA3FF" },
    markerShape: "shirt" as const,
    markerSize: "medium" as const,
    tilt: false,
    trailEnabled: false,
    reducedMotion: false,
    trailRef: { current: new Map<string, { x: number; y: number; t: number }[]>() },
    frontId: null,
    setFrontId: NOOP,
    ...overrides,
  };
}

describe("PixelStage overlays", () => {
  it("link and zone geometry is derived from toPx", () => {
    const scenario = JSON.parse(JSON.stringify(exampleScenario));
    // example keyframe 0 has links and zones; time=0 uses keyframe 0
    const { container } = render(<PixelStage {...baseProps({ scenario })} />);
    // verify pitch rect exists (overlay container)
    const svg = container.querySelector("svg")!;
    const width = Number(svg.getAttribute("width"));
    expect(width).toBeGreaterThan(0);
    // zones render a rect with dashed stroke
    const zoneRects = container.querySelectorAll("rect[stroke-dasharray='6 6']");
    expect(zoneRects.length).toBeGreaterThan(0);
    // links render line elements with stroke #E5432D
    const links = container.querySelectorAll("line[stroke='#E5432D']");
    expect(links.length).toBeGreaterThan(0);
  });

  it("sfx placement stays within the stage for every pitch size", () => {
    const pitches = [
      { length: 40, width: 30 },
      { length: 60, width: 40 },
      { length: 105, width: 68 },
    ];
    for (const pitch of pitches) {
      const scenario = JSON.parse(JSON.stringify(exampleScenario));
      scenario.pitch = pitch;
      // ensure keyframe times valid
      const { container } = render(
        <PixelStage {...baseProps({ scenario, time: 0, reducedMotion: false })} />,
      );
      const svg = container.querySelector("svg")!;
      const width = Number(svg.getAttribute("width"));
      const height = Number(svg.getAttribute("height"));
      // sfx word should be within bounds if rendered (reducedMotion false)
      const sfxText = container.querySelector(".sfx-word");
      if (sfxText) {
        const x = Number(sfxText.getAttribute("x"));
        const y = Number(sfxText.getAttribute("y"));
        const fontSize = Number(
          sfxText.getAttribute("style")?.match(/font-size:\s*(\d+)px/)?.[1] ?? 0,
        );
        const halfWidth = (sfxText.textContent?.length ?? 0) * fontSize * 0.3;
        expect(x - halfWidth).toBeGreaterThanOrEqual(0);
        expect(x + halfWidth).toBeLessThanOrEqual(width);
        expect(y - fontSize).toBeGreaterThanOrEqual(0);
        expect(y + fontSize).toBeLessThanOrEqual(height);
      }
      expect(width).toBeGreaterThan(0);
      expect(height).toBeGreaterThan(0);
    }
  });

  it("projected tilt corners stay inside the frame", () => {
    const tilt = { enabled: true, angleDeg: 35, perspectivePx: 900 };
    const pitch = { length: 40, width: 30 };
    const corners = [
      [0, 0],
      [pitch.length, 0],
      [0, pitch.width],
      [pitch.length, pitch.width],
    ];
    for (const [x, y] of corners) {
      const { sx, sy } = tiltProject(x, y, pitch, tilt);
      expect(sx).toBeGreaterThanOrEqual(0);
      expect(sx).toBeLessThanOrEqual(1);
      expect(sy).toBeGreaterThanOrEqual(0);
      expect(sy).toBeLessThanOrEqual(1);
    }
  });

  it("reduced-motion class: no sfx word under reduced motion", () => {
    const { container } = render(<PixelStage {...baseProps({ reducedMotion: true })} />);
    const sfxText = container.querySelector(".sfx-word");
    expect(sfxText).toBeNull();
    const speedLines = container.querySelector(".sfx-lines");
    expect(speedLines).toBeNull();
  });
});
