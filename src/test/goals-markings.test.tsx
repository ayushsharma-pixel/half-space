import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render } from "@testing-library/react";
import { Goals } from "@/components/pitch/Goals";
import { Pitch } from "@/components/Pitch";
import { ReplayBoard } from "@/components/board/ReplayBoard";
import { exampleScenario } from "@/lib/scenario/example";

const noop = () => {};

const baseProps = {
  scenario: exampleScenario,
  teamColours: { A: "#E5432D", B: "#4DA3FF" },
  setTeamColours: noop,
  teamNames: { A: "Team A", B: "Team B" },
  setTeamNames: noop,
  onScenarioChange: noop,
  pitchSize: { length: 40, width: 30 },
  setPitchSize: noop,
  playing: false,
  setPlaying: noop,
  speed: 1,
  setSpeed: noop,
  time: 0,
  setTime: noop,
  trailEnabled: false,
  setTrailEnabled: noop,
  reducedMotion: false,
  maxT: 4.5,
  tilt: false,
  onToggleTilt: noop,
};

function mockStageWidth(width: number) {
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

describe("Goals group contents", () => {
  beforeEach(() => {
    vi.stubGlobal("ResizeObserver", undefined);
    mockStageWidth(800);
  });
  afterEach(() => vi.restoreAllMocks());

  it("goal group contains only posts, back frame and a net rectangle; no circles or long lines", () => {
    const { container } = render(<Goals length={105} width={68} orient="horizontal" />);
    const goalsG = container.querySelector('g[aria-label="Goals"]')!;
    // two goal sub-groups (left + right), each: backFrame rect + net rect + 2 post rects
    const goalGroups = goalsG.querySelectorAll(":scope > g");
    expect(goalGroups.length).toBe(2);
    for (const gg of goalGroups) {
      const rects = gg.querySelectorAll("rect");
      expect(rects.length).toBe(4);
      const circles = gg.querySelectorAll("circle");
      expect(circles.length).toBe(0);
      const lines = gg.querySelectorAll("line");
      expect(lines.length).toBe(0);
    }
  });

  it("net uses a userSpaceOnUse pattern with a 0.35 m tile", () => {
    const { container } = render(<Goals length={105} width={68} orient="horizontal" />);
    const patterns = container.querySelectorAll("pattern");
    const netPattern = Array.from(patterns).find((p) => p.getAttribute("id")?.includes("net"));
    expect(netPattern).not.toBeUndefined();
    expect(netPattern!.getAttribute("patternUnits")).toBe("userSpaceOnUse");
    expect(Number(netPattern!.getAttribute("width"))).toBeCloseTo(0.35);
    expect(Number(netPattern!.getAttribute("height"))).toBeCloseTo(0.35);
  });
});

describe("Pitch markings", () => {
  beforeEach(() => {
    vi.stubGlobal("ResizeObserver", undefined);
    mockStageWidth(800);
  });
  afterEach(() => vi.restoreAllMocks());

  it("markings group is a sibling of goals, never inside a goal", () => {
    const { container } = render(<Pitch markers={[]} formation="4-3-3" />);
    const svg = container.querySelector("svg")!;
    const goalsG = svg.querySelector('g[aria-label="Goals"]')!;
    const markings = svg.querySelector('g[stroke="#f2efe8"]')!;
    expect(markings).not.toBeNull();
    expect(markings.parentElement).toBe(svg);
    expect(goalsG.parentElement).toBe(svg);
    expect(goalsG.contains(markings)).toBe(false);
    expect(markings.contains(goalsG)).toBe(false);
  });

  it("markings are #F2EFE8 at 85% opacity, at least 1.5 px on screen, over #1E252B", () => {
    const { container } = render(<Pitch markers={[]} formation="4-3-3" />);
    const svg = container.querySelector("svg")!;
    const pitchFill = svg.querySelector('rect[fill="#1e252b"]')!;
    expect(pitchFill).not.toBeNull();
    const markings = svg.querySelector('g[stroke="#f2efe8"]')!;
    expect(markings.getAttribute("stroke-opacity")).toBe("0.85");
    const strokeW = Number(markings.getAttribute("stroke-width"));
    expect(strokeW * (800 / 76)).toBeGreaterThanOrEqual(1.5);
  });

  it("every marking lies inside the pitch bounds", () => {
    const { container } = render(<Pitch markers={[]} formation="4-3-3" />);
    const svg = container.querySelector("svg")!;
    const markings = svg.querySelector('g[stroke="#f2efe8"]')!;
    const lines = markings.querySelectorAll("line, rect, circle, path");
    for (const el of lines) {
      const x = Number(el.getAttribute("x") ?? el.getAttribute("cx") ?? "0");
      const y = Number(el.getAttribute("y") ?? el.getAttribute("cy") ?? "0");
      const w = Number(el.getAttribute("width") ?? "0");
      const h = Number(el.getAttribute("height") ?? "0");
      const r = Number(el.getAttribute("r") ?? "0");
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + w).toBeLessThanOrEqual(68);
      expect(y + h).toBeLessThanOrEqual(105);
      expect(x - r).toBeGreaterThanOrEqual(-0.01);
      expect(y - r).toBeGreaterThanOrEqual(-0.01);
      expect(x + r).toBeLessThanOrEqual(68.01);
      expect(y + r).toBeLessThanOrEqual(105.01);
    }
  });
});

describe("Replay stage pitch fill and markings", () => {
  beforeEach(() => {
    vi.stubGlobal("ResizeObserver", undefined);
    mockStageWidth(800);
  });
  afterEach(() => vi.restoreAllMocks());

  it("replay renders a pitch fill #1E252B and visible markings", () => {
    const { container } = render(<ReplayBoard {...baseProps} />);
    const pitchFill = container.querySelector('rect[fill="#1e252b"], rect[fill="#1E252B"]');
    expect(pitchFill).not.toBeNull();
    const markings = container.querySelector('g[stroke="#f2efe8"]');
    expect(markings).not.toBeNull();
  });
});
