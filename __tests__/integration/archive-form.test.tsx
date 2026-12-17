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
});
