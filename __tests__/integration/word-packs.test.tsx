import { render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import WordPacks from "@/Components/Modals/WordPacks/WordPacks";

const winterLink = () =>
  screen.queryByRole("link", { name: /Winter 2026/, hidden: true });

describe("Word pack selector", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-25T00:00:00-05:00"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("links to a themed pack with its description from its start date", () => {
    render(<WordPacks />);

    expect(winterLink()).toHaveAttribute("href", "/pack/winter-2026");
    expect(winterLink()).toHaveTextContent(
      "A festive collection of words inspired by Christmas",
    );
  });

  it("hides a pack until it starts in New York", () => {
    vi.setSystemTime(new Date("2026-12-24T23:59:59-05:00"));

    render(<WordPacks />);

    expect(winterLink()).not.toBeInTheDocument();
  });

  it("does not list the everyday random list as a pack", () => {
    render(<WordPacks />);

    expect(screen.queryByText("Random List")).not.toBeInTheDocument();
  });

  it("can be closed", () => {
    render(<WordPacks />);

    const popover = screen.getByRole("region", {
      name: "Word Packs",
      hidden: true,
    });
    const closeButton = within(popover).getByRole("button", {
      name: "Close word packs",
      hidden: true,
    });
    expect(closeButton).toHaveAttribute("popoverTarget", popover.id);
    expect(closeButton).toHaveAttribute("popoverTargetAction", "hide");
  });
});
