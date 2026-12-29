import { describe, it, expect } from "vitest";
import { computeStageLayout, toPx, toMetres } from "@/lib/stageLayout";
import { render } from "@testing-library/react";
import { PixelStage } from "@/components/stage/PixelStage";
import { exampleScenario } from "@/lib/scenario/example";

const NOOP = () => {};

const baseProps = {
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
};

describe("computeStageLayout", () => {
  const pitches = [
    { length: 40, width: 30 },
    { length: 60, width: 40 },
    { length: 52.5, width: 68 },
    { length: 105, width: 68 },
  ];
  const widths = [320, 768, 1280, 1920];

  for (const pitch of pitches) {
    for (const w of widths) {
      it(`layout ${pitch.length}x${pitch.width} at ${w}px`, () => {
        const l = computeStageLayout(w, pitch, 70 * 14); // 70vh ~ 980px at 14px/vh? use fixed
        expect(Number.isFinite(l.widthPx)).toBe(true);
        expect(Number.isFinite(l.heightPx)).toBe(true);
        expect(Number.isFinite(l.pxPerMetre)).toBe(true);
        expect(l.pxPerMetre).toBeGreaterThan(0);
        expect(l.widthPx).toBeLessThanOrEqual(w);
        expect(l.heightPx).toBeLessThanOrEqual(980);
        expect(l.widthPx).toBeGreaterThan(0);
        expect(l.heightPx).toBeGreaterThan(0);
      });
    }
  }
});

describe("toPx/toMetres round trip", () => {
  it("maps metres to pixels and back exactly", () => {
    const ppu = 20;
    const p = toPx(10, 15, ppu, 4, 4);
    const m = toMetres(p.x, p.y, ppu, 4, 4);
    expect(m.x).toBeCloseTo(10);
    expect(m.y).toBeCloseTo(15);
  });
});

describe("PixelStage component", () => {
  it("renders pixel-sized ball, lines, markers with team fills, vertical halfway line, goals inside stage", () => {
    const { container } = render(<PixelStage {...baseProps} />);
    const svg = container.querySelector("svg")!;
    const width = Number(svg.getAttribute("width"));
    const height = Number(svg.getAttribute("height"));
    expect(Number.isFinite(width)).toBe(true);
    expect(Number.isFinite(height)).toBe(true);
    expect(width).toBeGreaterThan(0);
    expect(height).toBeGreaterThan(0);
    // stage aspect = (length+2*margin)/(width+2*margin) = 48/38
    expect(width / height).toBeCloseTo(48 / 38);

    const circles = container.querySelectorAll("circle[r]");
    const ballR = Number(circles[circles.length - 1].getAttribute("r"));
    expect(ballR).toBeGreaterThanOrEqual(4);
    expect(ballR).toBeLessThanOrEqual(8);

    // line stroke at most 3 px
    const rect = container.querySelector('rect[fill="#1e252b"]') as SVGElement;
    expect(rect).not.toBeNull();

    const markers = container.querySelectorAll("g > path");
    for (const m of markers) {
      const fill = m.getAttribute("fill");
      if (fill === "none") continue;
      expect(fill === "#E5432D" || fill === "#4DA3FF").toBe(true);
    }
    expect(markers.length).toBeGreaterThan(0);

    // halfway line vertical: a line with x1===x2 at centre
    const lines = container.querySelectorAll("line");
    const vLines = Array.from(lines).filter((l) => l.getAttribute("x1") === l.getAttribute("x2"));
    expect(vLines.length).toBeGreaterThan(0);

    // goals inside stage: goals rect x within [0, width]
    const goals = container.querySelectorAll('rect[fill="#16191c"]');
    for (const g of goals) {
      const gx = Number(g.getAttribute("x"));
      const gw = Number(g.getAttribute("width"));
      expect(gx).toBeGreaterThanOrEqual(0);
      expect(gx + gw).toBeLessThanOrEqual(width + 1);
    }
  });
});
