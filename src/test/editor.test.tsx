import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Editor } from "@/components/board/Editor";
import { exampleScenario } from "@/lib/scenario/example";
import { SCENARIO_STORAGE_KEY } from "@/lib/scenario/persistence";

describe("Editor persistence and drag", () => {
  beforeEach(() => localStorage.clear());

  it("loads a saved scenario", () => {
    const loaded = {
      ...exampleScenario,
      keyframes: exampleScenario.keyframes.map((kf, i) =>
        i === 0 ? { ...kf, caption: "Loaded scenario" } : kf,
      ),
    };
    localStorage.setItem(SCENARIO_STORAGE_KEY, JSON.stringify({ version: 2, scenario: loaded }));
    render(<Editor mode="Edit" onModeChange={() => {}} />);
    expect(screen.getByLabelText("Keyframe 0 caption")).toHaveValue("Loaded scenario");
  });

  it("falls back to the example when stored data is corrupt", async () => {
    localStorage.setItem(SCENARIO_STORAGE_KEY, "{not json");
    render(<Editor mode="Edit" onModeChange={() => {}} />);
    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem(SCENARIO_STORAGE_KEY)!).scenario).toEqual(
        exampleScenario,
      );
    });
  });

  it("falls back to the example on a version mismatch", async () => {
    localStorage.setItem(
      SCENARIO_STORAGE_KEY,
      JSON.stringify({ version: 3, scenario: exampleScenario }),
    );
    render(<Editor mode="Edit" onModeChange={() => {}} />);
    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem(SCENARIO_STORAGE_KEY)!).scenario).toEqual(
        exampleScenario,
      );
    });
  });

  it("disables tilt in Edit mode with the Replay note", () => {
    render(<Editor mode="Edit" onModeChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Tilt" })).toBeDisabled();
    expect(screen.getByText("Tilt is available in Replay")).toBeTruthy();
  });

  it("does not change the scenario when a press has no movement", async () => {
    render(<Editor mode="Edit" onModeChange={() => {}} />);
    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem(SCENARIO_STORAGE_KEY)!).scenario).toEqual(
        exampleScenario,
      );
    });
    const svg = document.querySelector("svg") as SVGSVGElement;
    vi.spyOn(svg, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 300,
      right: 400,
      bottom: 300,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const marker = svg.querySelector('g[role="button"]') as Element;
    fireEvent.pointerDown(marker, { clientX: 200, clientY: 150, pointerId: 1 });
    fireEvent.pointerMove(svg, { clientX: 200, clientY: 150, pointerId: 1 });
    fireEvent.pointerUp(svg, { clientX: 200, clientY: 150, pointerId: 1 });
    expect(screen.getByRole("button", { name: /Undo/ })).toBeDisabled();
    expect(screen.getAllByLabelText(/^Keyframe \d+ time$/)).toHaveLength(4);
  });
});
