import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

import DateForm from "@/Components/Modals/CluelessArchive/DateForm";

describe("Archive word pack selector", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-03T12:00:00-05:00"));
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("defaults to the random pack", () => {
    render(<DateForm />);

    expect(screen.getByLabelText("Word pack")).toHaveValue("random-list");
  });

  it("routes an archived selection through the chosen pack", () => {
    render(<DateForm />);

    fireEvent.change(screen.getByLabelText("Word pack"), {
      target: { value: "winter-2026" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Play Archived Game" }));

    expect(push).toHaveBeenCalledWith(
      "/archive/2027-01-02?pack=winter-2026",
    );
  });

  it.each([
    ["earliest", 0, "2026-12-25"],
    ["latest", 0.999999, "2027-01-02"],
  ])("can pick the %s day of a pack at random", (_, random, date) => {
    vi.spyOn(Math, "random").mockReturnValue(random);
    render(<DateForm initialTheme="winter-2026" />);

    fireEvent.click(screen.getByRole("button", { name: "Play Random Day" }));

    expect(push).toHaveBeenCalledWith(`/archive/${date}?pack=winter-2026`);
  });

  it("has nothing to replay on a pack's first day", () => {
    vi.setSystemTime(new Date("2026-12-25T12:00:00-05:00"));

    render(<DateForm initialTheme="winter-2026" />);

    expect(
      screen.getByText("No archived games are available for this word pack yet."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Play Archived Game" }),
    ).not.toBeInTheDocument();
  });
});
