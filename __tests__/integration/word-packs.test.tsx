import { render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { describe, expect, it } from "vitest";

import WordPacks from "@/Components/Modals/WordPacks/WordPacks";

describe("Word pack selector", () => {
  it("lists themed packs with descriptions and excludes the random list", () => {
    render(<WordPacks />);

    const popover = screen.getByRole("region", {
      name: "Word Packs",
      hidden: true,
    });
    const openButton = screen.getByRole("button", {
      name: "Choose a word pack",
    });
    expect(openButton).toHaveAttribute("popoverTarget", popover.id);
    expect(openButton).toHaveAttribute("popoverTargetAction", "toggle");
    expect(popover).toHaveAttribute("popover", "auto");
    const closeButton = within(popover).getByRole("button", {
      name: "Close word packs",
      hidden: true,
    });
    expect(closeButton).toHaveAttribute("popoverTarget", popover.id);
    expect(closeButton).toHaveAttribute("popoverTargetAction", "hide");

    expect(
      within(popover).getByRole("link", {
        name: "Winter 2026",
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
