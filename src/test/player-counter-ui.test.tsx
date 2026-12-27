import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { Editor } from "@/components/board/Editor";
import { SCENARIO_STORAGE_KEY } from "@/lib/scenario/persistence";

function storedScenario() {
  return JSON.parse(localStorage.getItem(SCENARIO_STORAGE_KEY)!).scenario as {
    players: { id: string; team: string; number: number }[];
    keyframes: { players: { id: string }[] }[];
  };
}

describe("Edit-mode team counters", () => {
  beforeEach(() => localStorage.clear());

  it("shows per-team counters with keyboard-operable buttons", () => {
    render(<Editor mode="Edit" onModeChange={() => {}} />);
    const increaseA = screen.getByRole("button", { name: "Increase Team A players" });
    const decreaseA = screen.getByRole("button", { name: "Decrease Team A players" });
    expect(increaseA).toBeEnabled();
    expect(decreaseA).toBeEnabled();
    increaseA.focus();
    expect(document.activeElement).toBe(increaseA);
  });

  it("adds a player to every keyframe, announces it and keeps strict keyframes", () => {
    render(<Editor mode="Edit" onModeChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Increase Team A players" }));
    const scenario = storedScenario();
    expect(scenario.players.filter((p) => p.team === "A")).toHaveLength(3);
    for (const kf of scenario.keyframes) {
      expect(kf.players).toHaveLength(scenario.players.length);
    }
    expect(screen.getByRole("status")).toHaveTextContent(/player 3/i);
    const groupA = screen.getByRole("group", { name: "Team A players" });
    expect(within(groupA).getByText("3")).toBeTruthy();
  });

  it("disables decrease at one with a visible reason", () => {
    render(<Editor mode="Edit" onModeChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Decrease Team A players" }));
    // Example player moves across keyframes, so removal asks first.
    fireEvent.click(screen.getByRole("button", { name: /Confirm remove/ }));
    const decreaseA = screen.getByRole("button", { name: "Decrease Team A players" });
    expect(decreaseA).toBeDisabled();
    expect(screen.getByText("Minimum 1")).toBeTruthy();
  });

  it("disables increase at the maximum with a visible reason", () => {
    render(<Editor mode="Edit" onModeChange={() => {}} />);
    for (let i = 0; i < 4; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Increase Team A players" }));
    }
    const increaseA = screen.getByRole("button", { name: "Increase Team A players" });
    expect(increaseA).toBeDisabled();
    expect(screen.getByText("Maximum 6")).toBeTruthy();
  });
});
