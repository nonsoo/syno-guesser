import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
  useRouter: () => ({ push }),
}));

vi.mock("@/app/components/DailyGame", () => ({
  default: () => <div>Daily game</div>,
}));

import PackGame from "@/app/pack/[theme]/PackGame";

describe("Pack game", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-03T12:00:00-05:00"));
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the expired pack date picker and routes to its latest archived day", async () => {
    const page = await PackGame({
      params: Promise.resolve({ theme: "winter-2026" }),
    });
    render(page);

    expect(
      screen.getByRole("heading", { name: "Winter 2026 has ended" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "There are no new words to find in this pack, but you can replay past games from the archive.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Word pack")).toHaveValue("winter-2026");
    fireEvent.click(screen.getByRole("button", { name: "Play Archived Game" }));

    expect(push).toHaveBeenCalledWith(
      "/archive/2027-01-02?pack=winter-2026",
    );
    expect(screen.queryByText("Daily game")).not.toBeInTheDocument();
  });
});
