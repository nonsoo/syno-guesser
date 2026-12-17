import { render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

let WordPacks: typeof import("@/Components/Modals/WordPacks/WordPacks").default;

beforeAll(async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-25T12:00:00"));
  WordPacks = (await import("@/Components/Modals/WordPacks/WordPacks")).default;
});

afterAll(() => {
  vi.useRealTimers();
});

describe("Word pack selector", () => {
  it("lists themed packs with descriptions and excludes the random list", () => {
    render(<WordPacks />);

    const popover = screen.getByRole("region", {
      name: "Word Packs",
      hidden: true,
    });
    expect(popover).toHaveAttribute("popover", "auto");
    const closeButton = within(popover).getByRole("button", {
      name: "Close word packs",
      hidden: true,
    });
    expect(closeButton).toHaveAttribute("popoverTarget", popover.id);
    expect(closeButton).toHaveAttribute("popoverTargetAction", "hide");

    expect(
      within(popover).getByRole("img", {
        name: "Word clues leading to a hidden answer",
        hidden: true,
      }),
    ).toBeInTheDocument();
    expect(
      within(popover).getByRole("link", {
        name: /Winter 2026/,
        hidden: true,
      }),
    ).toHaveAttribute(
      "href",
      "/pack/winter-2026",
    );
    expect(
      screen.getByText(
        "A festive collection of words inspired by Christmas and the winter holiday season.",
      ),
    ).toBeInTheDocument();
    expect(within(popover).queryByText("Random List")).not.toBeInTheDocument();
  });
});
