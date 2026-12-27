import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Editor } from "@/components/board/Editor";
import { ReplayBoard } from "@/components/board/ReplayBoard";
import { exampleScenario } from "@/lib/scenario/example";
import { getStoredMarkerStyle, saveMarkerStyle } from "@/lib/markerStyle";
import { markerNumberColour } from "@/components/pitch/Marker";
import { contrastRatio } from "@/lib/geometry";

const STORAGE_KEY = "half-space-marker-style-v1";

describe("markerStyle storage", () => {
  beforeEach(() => localStorage.clear());

  it("defaults to shirt when nothing stored", () => {
    expect(getStoredMarkerStyle()).toBe("shirt");
  });

  it("returns circle when stored", () => {
    localStorage.setItem(STORAGE_KEY, "circle");
    expect(getStoredMarkerStyle()).toBe("circle");
  });

  it("falls back to shirt on invalid stored value", () => {
    localStorage.setItem(STORAGE_KEY, "bogus");
    expect(getStoredMarkerStyle()).toBe("shirt");
  });

  it("persists shirt style", () => {
    saveMarkerStyle("shirt");
    expect(localStorage.getItem(STORAGE_KEY)).toBe("shirt");
  });

  it("persists circle style", () => {
    saveMarkerStyle("circle");
    expect(localStorage.getItem(STORAGE_KEY)).toBe("circle");
  });

  it("falls back to shirt when localStorage is unavailable", () => {
    const original = globalThis.localStorage;
    Object.defineProperty(globalThis, "localStorage", {
      value: undefined,
      configurable: true,
    });
    expect(getStoredMarkerStyle()).toBe("shirt");
    saveMarkerStyle("circle");
    Object.defineProperty(globalThis, "localStorage", {
      value: original,
      configurable: true,
    });
  });
});

describe("markerNumberColour", () => {
  it("returns colour with at least 4.5:1 contrast against Team A red", () => {
    const colour = markerNumberColour("#E5432D");
    expect(contrastRatio(colour, "#E5432D")).toBeGreaterThanOrEqual(4.5);
  });

  it("returns colour with at least 4.5:1 contrast against Team B blue", () => {
    const colour = markerNumberColour("#4DA3FF");
    expect(contrastRatio(colour, "#4DA3FF")).toBeGreaterThanOrEqual(4.5);
  });

  it("returns a valid hex colour", () => {
    const colour = markerNumberColour("#E5432D");
    expect(colour).toMatch(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
  });
});

describe("Editor marker style toggle persistence", () => {
  beforeEach(() => localStorage.clear());

  it("remembers marker style in localStorage", () => {
    render(<Editor mode="Edit" onModeChange={() => {}} />);
    fireEvent.click(screen.getByText("Marker style: Shirt"));
    expect(localStorage.getItem(STORAGE_KEY)).toBe("circle");
    expect(screen.getByText("Marker style: Circle")).toBeTruthy();
  });

  it("restores marker style from localStorage on re-render", () => {
    localStorage.setItem(STORAGE_KEY, "circle");
    render(<Editor mode="Edit" onModeChange={() => {}} />);
    expect(screen.getByText("Marker style: Circle")).toBeTruthy();
  });
});

describe("ReplayBoard marker style toggle persistence", () => {
  beforeEach(() => localStorage.clear());

  it("remembers marker style in localStorage", () => {
    render(
      <ReplayBoard
        scenario={exampleScenario}
        teamColours={{ A: "#E5432D", B: "#4DA3FF" }}
        setTeamColours={() => {}}
        teamNames={{ A: "Team A", B: "Team B" }}
        setTeamNames={() => {}}
        onScenarioChange={() => {}}
        pitchSize={{ length: 40, width: 30 }}
        setPitchSize={() => {}}
        playing={false}
        setPlaying={() => {}}
        speed={1}
        setSpeed={() => {}}
        time={0}
        setTime={() => {}}
        trailEnabled={false}
        setTrailEnabled={() => {}}
        reducedMotion={false}
        maxT={4.5}
        tilt={false}
        onToggleTilt={() => {}}
      />,
    );
    fireEvent.click(screen.getByText("Circle markers"));
    expect(localStorage.getItem(STORAGE_KEY)).toBe("circle");
  });
});
