import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { HeroReplay } from "@/components/hero/HeroReplay";

function mockMatchMedia(matches: boolean) {
  return vi.fn().mockImplementation((query: string) => ({
    matches: query.includes("reduce") ? matches : false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

describe("HeroReplay reduced motion", () => {
  beforeEach(() => {
    vi.stubGlobal("matchMedia", mockMatchMedia(true));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows the first frame paused with a visible play button", () => {
    render(<HeroReplay />);
    const button = screen.getByRole("button", { name: "Play" });
    expect(button).toBeTruthy();
    expect(button.getAttribute("aria-pressed")).toBe("false");
  });

  it("renders the built-in example caption and tag", () => {
    render(<HeroReplay />);
    expect(screen.getByText(/Step 1 — Setup/i)).toBeTruthy();
    expect(screen.getByText(/A builds from the back/i)).toBeTruthy();
  });
});
