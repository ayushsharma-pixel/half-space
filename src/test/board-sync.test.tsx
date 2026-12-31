import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Board } from "@/routes/board";
import { HeroReplay } from "@/components/hero/HeroReplay";
import { exampleScenario } from "@/lib/scenario/example";
import { SCENARIO_STORAGE_KEY } from "@/lib/scenario/persistence";
import { ScenarioStoreProvider } from "@/lib/scenario/scenarioStore";

const TEAM_A = exampleScenario.teams[0].colour; // #E5432D

function countPlayerMarkers(container: HTMLElement, fill: string): number {
  const svg = container.querySelector("svg");
  if (!svg) return 0;
  return svg.querySelectorAll(`path[fill="${fill}"], circle[fill="${fill}"]`).length;
}

function renderBoard() {
  return render(
    <ScenarioStoreProvider>
      <Board />
    </ScenarioStoreProvider>,
  );
}

describe("Board edit→replay sync", () => {
  beforeEach(() => localStorage.clear());

  it("adds a player in Edit, shows 3 Team A markers in Replay, and persists on reload", () => {
    const { container } = renderBoard();
    expect(screen.getByText(/Replay mode/)).toBeTruthy();

    // switch to Edit
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByText(/Edit mode/)).toBeTruthy();

    // add a player to Team A
    fireEvent.click(screen.getByRole("button", { name: /Increase Team A players/ }));

    // switch to Replay (Board's button comes first in the DOM)
    const replayButtons = screen.getAllByRole("button", { name: "Replay" });
    fireEvent.click(replayButtons[0]);
    expect(screen.getByText(/Replay mode/)).toBeTruthy();

    expect(countPlayerMarkers(container, TEAM_A)).toBe(3);

    // remount simulates a reload
    renderBoard();
    const stored = JSON.parse(localStorage.getItem(SCENARIO_STORAGE_KEY)!);
    const savedTeamA = stored.scenario.players.filter((p: { team: string }) => p.team === "A");
    expect(savedTeamA.length).toBe(3);
  });

  it("Replay and Home hero load the same default example", () => {
    const { container } = renderBoard();
    expect(countPlayerMarkers(container, TEAM_A)).toBe(
      exampleScenario.players.filter((p) => p.team === "A").length,
    );

    const { container: heroContainer } = render(<HeroReplay />);
    expect(countPlayerMarkers(heroContainer, TEAM_A)).toBe(
      exampleScenario.players.filter((p) => p.team === "A").length,
    );
  });
});
