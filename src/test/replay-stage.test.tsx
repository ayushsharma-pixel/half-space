import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { ReplayBoard } from "@/components/board/ReplayBoard";
import { exampleScenario } from "@/lib/scenario/example";
import { addPlayer } from "@/lib/scenario/edit";
import { SCENARIO_STORAGE_KEY } from "@/lib/scenario/persistence";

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

describe("Replay stage rendering", () => {
  beforeEach(() => {
    vi.stubGlobal("ResizeObserver", undefined);
    mockStageWidth(800);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("renders a pitch rect filled #1E252B", () => {
    render(<ReplayBoard {...baseProps} />);
    const pitch = document.querySelector(
      'rect[fill="#1e252b"], rect[fill="#1E252B"], rect.fill-pitch',
    );
    expect(pitch).not.toBeNull();
  });

  it("renders visible pitch lines", () => {
    render(<ReplayBoard {...baseProps} />);
    const lines = document.querySelectorAll(
      'stroke[stroke="#D8D6CE"], .stroke-pitch-line, line[stroke]',
    );
    expect(lines.length).toBeGreaterThan(0);
  });

  it("renders the panel frame and pitch fill", () => {
    render(<ReplayBoard {...baseProps} />);
    expect(screen.getByRole("region", { name: "Comic panel" })).toBeTruthy();
    expect(document.querySelector('rect[fill="#1e252b"]')).not.toBeNull();
  });

  it("renders every marker filled with its team colour", () => {
    render(<ReplayBoard {...baseProps} />);
    const markers = document.querySelectorAll('g[role="button"]');
    expect(markers.length).toBeGreaterThan(0);
    for (const m of markers) {
      const filled = (m as Element).querySelector(
        "path[fill]:not([fill='none']), circle[fill]:not([fill='none'])",
      );
      const fill = filled?.getAttribute("fill");
      expect(fill === "#E5432D" || fill === "#4DA3FF").toBe(true);
      expect(fill).not.toBe("#000");
      expect(fill).not.toBeUndefined();
    }
  });

  it("Edit add-player -> autosave -> fresh Replay preserves marker fills", () => {
    const outcome = addPlayer(exampleScenario, "A");
    expect("error" in outcome).toBe(false);
    if ("error" in outcome) return;
    localStorage.setItem(
      SCENARIO_STORAGE_KEY,
      JSON.stringify({ version: 2, scenario: outcome.scenario }),
    );
    render(<ReplayBoard {...baseProps} scenario={outcome.scenario} />);
    const markers = document.querySelectorAll('g[role="button"]');
    for (const m of markers) {
      const filled = (m as Element).querySelector(
        "path[fill]:not([fill='none']), circle[fill]:not([fill='none'])",
      );
      const fill = filled?.getAttribute("fill");
      expect(fill === "#E5432D" || fill === "#4DA3FF").toBe(true);
      expect(fill).not.toBe("#000");
    }
  });

  it("falls back to default team colour when team colour is missing", () => {
    const scenario = JSON.parse(JSON.stringify(exampleScenario));
    scenario.teams[0].colour = "";
    render(
      <ReplayBoard {...baseProps} scenario={scenario} teamColours={{ A: "", B: "#4DA3FF" }} />,
    );
    const markers = document.querySelectorAll('g[role="button"] path, g[role="button"] circle');
    for (const m of markers) {
      const fill = m.getAttribute("fill");
      expect(fill).not.toBe("#000");
      expect(fill).not.toBeUndefined();
    }
  });

  it("never renders a zero or undefined marker diameter at zero stage width", () => {
    mockStageWidth(0);
    render(<ReplayBoard {...baseProps} />);
    const markers = document.querySelectorAll('g[role="button"]');
    for (const m of markers) {
      const scaleG = m.querySelector('g[transform^="scale("]');
      expect(scaleG).not.toBeNull();
      const transform = scaleG?.getAttribute("transform");
      const s = Number(transform?.match(/scale\(([^)]+)\)/)?.[1]);
      expect(s).toBeGreaterThan(0);
    }
  });
});
