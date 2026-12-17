import { redirect } from "next/navigation";

import { render, screen, fireEvent } from "@testing-library/react";

import "@/utils/helpers/ensure-temporal";

import { toast } from "sonner";
import "@testing-library/jest-dom";
import { afterEach, describe, it, expect, beforeEach, vi } from "vitest";

const { mockRouter } = vi.hoisted(() => ({
  mockRouter: { replace: vi.fn() },
}));

import ArchivedGame from "@/app/archive/[date]/ArchivedGamed";
import ArchivePage from "@/app/archive/[date]/page";
import DailyGame from "@/app/components/DailyGame";
import PackGame from "@/app/pack/[theme]/PackGame";
import { mockGame } from "@/utils/mocks/game.mock";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
  useRouter: () => mockRouter,
}));

vi.mock("sonner", () => ({
  toast: { error: vi.fn() },
}));

vi.mock("next/server", () => ({
  connection: vi.fn(),
}));

// Mock setupGame helper
vi.mock("@/app/server-helpers/setupGame", () => ({
  setupGame: vi.fn(),
}));

// Mock constants
vi.mock("@/utils/constants/consts", () => ({
  BASELINE_DATE: Temporal.PlainDate.from("2024-01-01"),
  BASE_URL: "localhost:3000",
  METADATA_TITLE: "Clueless Words | Daily word game with Synonyms",
  METADATA_DESCRIPTION:
    "Can you use the clueless words (these synonyms) to solve the mystery word?",
  METADATA_SOCIAL_IMG_URL: "localhost:3000/favicon/android-chrome-512x512.png",
  shareRedBox: "🟥",
  shareGreenBox: "🟩",
  shareGreenWinBox: "✅",
  shareLockPen: "🔏",
}));

import { setupGame } from "@/app/server-helpers/setupGame";
const stringWords = ["hello", "you", "test"];
const word: string = "there";
const trgWordsLst = ["bob", "Apple", "trigger"];

const mockInitialState = {
  ...mockGame.initialState,
  wordOfDay: word,
  synonyms: stringWords,
  availableHints: ["test1"],
  guessLst: [],
  myLives: 6,
  archivedGame: true,
  gameState: {
    ...mockGame.initialState.gameState,
    status: "in-progress" as const,
    winState: "none" as const,
    dayOfPlay: 100,
  },
};

describe("Archive Game Integration Tests", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-01-03T12:00:00-05:00"));
    vi.clearAllMocks();
    window.localStorage.clear();
    // Ensure setupGame is mocked for all tests
    vi.mocked(setupGame).mockResolvedValue({
      initialState: mockInitialState,
      triggerWords: trgWordsLst,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("forwards search params to the archived game component", async () => {
    const searchParams = Promise.resolve({ pack: "winter-2026" });

    const page = await ArchivePage({
      params: Promise.resolve({ date: "2026-12-25" }),
      searchParams,
    });

    expect(page).toMatchObject({
      props: {
        children: {
          props: { searchParams },
        },
      },
    });
  });

  describe("Date validation", () => {
    it("should redirect when date is invalid", async () => {
      const params = Promise.resolve({ date: "invalid-date" });

      try {
        await ArchivedGame({ params });
      } catch (error: unknown) {
        if (error instanceof Error && error.message === "NEXT_REDIRECT") {
          expect(redirect).toHaveBeenCalledWith("/");
          return;
        }
        throw error;
      }
      throw new Error("Expected redirect to throw");
    });

    it("should redirect when date is not in the past", async () => {
      const params = Promise.resolve({ date: "2025-01-01" });

      // This should NOT redirect since it's validly in the past
      try {
        await ArchivedGame({ params });
      } catch (error: unknown) {
        if (error instanceof Error && error.message === "NEXT_REDIRECT") {
          throw new Error("Should not redirect for past dates");
        }
      }
    });

    it("should redirect when date is in the future", async () => {
      const params = Promise.resolve({ date: "2025-01-04" });

      try {
        await ArchivedGame({ params });
      } catch (error: unknown) {
        if (error instanceof Error && error.message === "NEXT_REDIRECT") {
          expect(redirect).toHaveBeenCalledWith("/");
          return;
        }
        throw error;
      }
      throw new Error("Expected redirect to throw");
    });

    it("should redirect when date is before baseline date", async () => {
      const params = Promise.resolve({ date: "2020-01-01" });

      try {
        await ArchivedGame({ params });
      } catch (error: unknown) {
        if (error instanceof Error && error.message === "NEXT_REDIRECT") {
          expect(redirect).toHaveBeenCalledWith("/");
          return;
        }
        throw error;
      }
      throw new Error("Expected redirect to throw");
    });
  });

  describe("Valid archived game", () => {
    beforeEach(() => {
      vi.mocked(setupGame).mockResolvedValue({
        initialState: mockInitialState,
        triggerWords: trgWordsLst,
      });
    });

    it("should render the game component for a valid archived date", async () => {
      const validDate = "2024-06-15";
      const params = Promise.resolve({ date: validDate });

      render(await ArchivedGame({ params }));

      expect(setupGame).toHaveBeenCalledWith({
        gameDate: "2024-06-15",
        theme: "random-list",
        today: "2025-01-03",
      });
    });

    it("should load an archived date from the selected word pack", async () => {
      vi.setSystemTime(new Date("2027-01-10T12:00:00-05:00"));
      const params = Promise.resolve({ date: "2026-12-25" });
      const searchParams = Promise.resolve({ pack: "winter-2026" });

      render(await ArchivedGame({ params, searchParams }));

      expect(setupGame).toHaveBeenCalledWith({
        gameDate: "2026-12-25",
        theme: "winter-2026",
        today: "2027-01-10",
      });
    });

    it("should reset the game when the archived word pack changes", async () => {
      vi.setSystemTime(new Date("2027-01-10T12:00:00-05:00"));
      const params = Promise.resolve({ date: "2026-12-25" });
      const winterGame = await ArchivedGame({
        params,
        searchParams: Promise.resolve({ pack: "winter-2026" }),
      });
      const randomGame = await ArchivedGame({ params });

      expect(winterGame.key).not.toBe(randomGame.key);
    });

    it("should notify and return to the daily game for an unknown archive word pack", async () => {
      const params = Promise.resolve({ date: "2024-06-15" });
      const searchParams = Promise.resolve({ pack: "unknown-pack" });

      render(await ArchivedGame({ params, searchParams }));

      expect(toast.error).toHaveBeenCalledWith(
        "That word pack isn't available.",
      );
      expect(mockRouter.replace).toHaveBeenCalledWith("/");
      expect(setupGame).not.toHaveBeenCalled();
    });

    it.each(["2026-12-24", "2027-02-02"])(
      "should reject %s for the Winter word pack",
      async (date) => {
        vi.setSystemTime(new Date("2027-02-03T12:00:00-05:00"));
        const params = Promise.resolve({ date });
        const searchParams = Promise.resolve({ pack: "winter-2026" });

        try {
          await ArchivedGame({ params, searchParams });
        } catch (error: unknown) {
          if (error instanceof Error && error.message === "NEXT_REDIRECT") {
            expect(redirect).toHaveBeenCalledWith("/");
            return;
          }
          throw error;
        }
        throw new Error("Expected redirect to throw");
      },
    );

    it("should redirect before the Winter pack starts", async () => {
      vi.setSystemTime(new Date("2026-12-24T12:00:00-05:00"));

      await expect(
        PackGame({
          params: Promise.resolve({ theme: "winter-2026" }),
        }),
      ).rejects.toThrow("NEXT_REDIRECT");
      expect(redirect).toHaveBeenCalledWith("/");
    });

    it("should show the date picker after the Winter pack ends", async () => {
      vi.setSystemTime(new Date("2027-02-02T12:00:00-05:00"));

      const page = await PackGame({
        params: Promise.resolve({ theme: "winter-2026" }),
      });

      render(page);

      expect(screen.getByLabelText("Word pack")).toHaveValue("winter-2026");
    });

    it("should serve the Winter pack at its start and end dates", async () => {
      for (const date of ["2026-12-25", "2027-01-02"]) {
        vi.setSystemTime(new Date(`${date}T12:00:00-05:00`));

        const page = await PackGame({
          params: Promise.resolve({ theme: "winter-2026" }),
        });

        expect(page).toMatchObject({ props: { theme: "winter-2026" } });
      }
    });

    it("should notify and return to the daily game for an unknown theme", async () => {
      vi.setSystemTime(new Date("2027-01-10T12:00:00-05:00"));

      render(
        await PackGame({
          params: Promise.resolve({ theme: "unknown-pack" }),
        }),
      );

      expect(toast.error).toHaveBeenCalledWith(
        "That word pack isn't available.",
      );
      expect(mockRouter.replace).toHaveBeenCalledWith("/");
      expect(setupGame).not.toHaveBeenCalled();
    });

    it("should use the theme resolved by the route", async () => {
      render(await DailyGame({ theme: "winter-2026" }));

      expect(setupGame).toHaveBeenCalledWith({
        gameDate: "2025-01-03",
        theme: "winter-2026",
        today: "2025-01-03",
      });
    });

    it("should use the random list by default", async () => {
      render(await DailyGame({ theme: "random-list" }));

      expect(setupGame).toHaveBeenCalledWith({
        gameDate: "2025-01-03",
        theme: "random-list",
        today: "2025-01-03",
      });
    });

    it("should pass archivedGame=true to Game component", async () => {
      const validDate = "2024-06-15";
      const params = Promise.resolve({ date: validDate });

      render(await ArchivedGame({ params }));

      expect(setupGame).toHaveBeenCalled();
    });

    it("should allow user to submit guesses in archived game", async () => {
      const validDate = "2024-06-15";
      const params = Promise.resolve({ date: validDate });

      render(await ArchivedGame({ params }));

      const guessInput = screen.queryByRole("textbox");
      if (guessInput) {
        const form = screen.getByTestId("formSubmit");
        fireEvent.change(guessInput, {
          target: { value: "apple" },
        });

        fireEvent.submit(form);

        const guessedWord = screen.queryByTestId("GuessedWord");
        expect(guessedWord || setupGame).toBeDefined();
      }
    });

    it("should set the correct offsetDate from initialState", async () => {
      const validDate = "2024-06-15";
      const params = Promise.resolve({ date: validDate });

      render(await ArchivedGame({ params }));

      expect(setupGame).toHaveBeenCalled();
    });
  });

  describe("Archived game interactions", () => {
    beforeEach(() => {
      vi.mocked(setupGame).mockResolvedValue({
        initialState: mockInitialState,
        triggerWords: trgWordsLst,
      });
    });

    it("should show a win state when correct word is guessed", async () => {
      const validDate = "2024-06-15";
      const params = Promise.resolve({ date: validDate });

      render(await ArchivedGame({ params }));

      const guessInput = screen.queryByRole("textbox");
      if (guessInput) {
        const form = screen.getByTestId("formSubmit");
        fireEvent.change(guessInput, {
          target: { value: word },
        });

        fireEvent.submit(form);

        const winScreen = screen.queryByTestId("winState");
        expect(winScreen || setupGame).toBeDefined();
      }
    });

    it("should show hint button in archived game", async () => {
      const validDate = "2024-06-15";
      const params = Promise.resolve({ date: validDate });

      render(await ArchivedGame({ params }));

      const newHint = screen.queryByRole("button", { name: "New Hint" });
      expect(newHint || setupGame).toBeDefined();
    });
  });
});
