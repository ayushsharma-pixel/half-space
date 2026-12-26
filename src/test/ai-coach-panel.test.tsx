import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { AiCoach } from "@/components/AiCoach";

vi.mock("@tanstack/react-start", () => ({
  useServerFn: (fn: unknown) => fn,
}));

vi.mock("@/lib/ai-coach.functions", () => ({
  checkCoachConfiguration: vi.fn(),
  getCoachAdvice: vi.fn(),
}));

import { checkCoachConfiguration } from "@/lib/ai-coach.functions";

describe("AiCoach panel", () => {
  beforeEach(() => vi.clearAllMocks());

  it("renders nothing when the server reports it is not configured", async () => {
    vi.mocked(checkCoachConfiguration).mockResolvedValue({ ok: true, configured: false });
    render(<AiCoach onApply={() => {}} />);
    await waitFor(() => expect(checkCoachConfiguration).toHaveBeenCalled());
    expect(screen.queryByText("AI Coach")).toBeNull();
  });

  it("renders the form when the server reports it is configured", async () => {
    vi.mocked(checkCoachConfiguration).mockResolvedValue({ ok: true, configured: true });
    render(<AiCoach onApply={() => {}} />);
    expect(await screen.findByRole("button", { name: /Recommend a formation/ })).toBeTruthy();
  });
});
