import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/utils/constants/word-lists", () => ({
  wordListThemes: {},
  getAvailableWordPacks: () => [],
}));

import WordPacks from "@/Components/Modals/WordPacks/WordPacks";

describe("Word pack selector with no available packs", () => {
  it("shows an empty state", () => {
    render(<WordPacks />);

    expect(
      screen.getByText("No available word packs at the moment."),
    ).toBeInTheDocument();
  });
});
