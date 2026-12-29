import type { GameState } from "@/utils/store/GameStore/gameStore.types";

import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Game from "@/app/components/Game";
import GameProvider from "@/utils/context/GameContext";
import { mockGame } from "@/utils/mocks/game.mock";

const initialState: GameState = {
  ...mockGame.initialState,
  wordOfDay: "there",
  synonyms: ["hello", "you", "test"],
  availableHints: ["test1"],
};

const renderGame = (overrides: Partial<GameState> = {}) =>
  render(
    <GameProvider
      initialState={{ ...initialState, ...overrides }}
      hasAccount={false}
      theme="random-list"
    >
      <Game triggerWords={mockGame.triggerWords} />
    </GameProvider>,
  );

const guess = (word: string) => {
  fireEvent.change(screen.getByRole("textbox", { name: "Enter a word" }), {
    target: { value: word },
  });
  fireEvent.submit(screen.getByTestId("formSubmit"));
};

const newHintButton = () => screen.getByRole("button", { name: "New Hint" });
const noSynonymsMessage = () =>
  screen.queryByText(/does not have any synonyms/i);

describe("Playing the game", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-03T12:00:00-05:00"));
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows a wrong guess and takes away a life", () => {
    renderGame();

    guess("apple");

    expect(screen.getByTestId("GuessedWord")).toHaveTextContent("apple");
    expect(screen.getAllByTestId("liveMeter")).toHaveLength(5);
  });

  it("warns about an unknown word for three seconds", () => {
    renderGame();

    guess("sdsdsd");

    act(() => vi.advanceTimersByTime(2999));
    expect(screen.getByText("Not in word list")).toBeVisible();

    act(() => vi.advanceTimersByTime(1));
    expect(screen.queryByText("Not in word list")).not.toBeInTheDocument();
    expect(screen.getAllByTestId("liveMeter")).toHaveLength(6);
  });

  it("reveals another synonym when a hint is taken", () => {
    renderGame();

    fireEvent.click(newHintButton());

    expect(screen.getByText("test1")).toBeVisible();
    expect(newHintButton()).toBeDisabled();
  });

  it("explains when the word has no synonyms to offer", () => {
    renderGame({ synonyms: [], availableHints: [] });

    expect(newHintButton()).toBeDisabled();
    expect(noSynonymsMessage()).toBeVisible();
  });

  it("does not claim there are no synonyms after all hints are revealed", () => {
    renderGame({
      synonyms: ["one", "two", "three", "four"],
      availableHints: [],
    });

    expect(noSynonymsMessage()).not.toBeInTheDocument();
  });

  it("shows the winning screen with every guess made", () => {
    renderGame();

    guess("apple");
    guess("there");

    expect(screen.getByTestId("winState")).toBeVisible();
    expect(
      screen.getAllByTestId("guessEntered").map((node) => node.textContent),
    ).toEqual(["apple", "there"]);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("shows the losing screen and the secret word after six wrong guesses", () => {
    renderGame();

    for (let i = 0; i < 6; i++) guess("apple");

    expect(screen.getByTestId("loseState")).toBeVisible();
    expect(screen.getByText("there")).toBeVisible();
  });

  it("offers sharing and statistics for the daily game", () => {
    renderGame();

    guess("there");

    expect(
      screen.getByRole("button", { name: "Share my score" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Current Win Streak")).toBeInTheDocument();
  });

  it("offers more archived games after finishing an archived one", () => {
    renderGame({ archivedGame: true });

    guess("there");

    expect(
      screen.getByRole("button", { name: "Another Archived Challenge" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Share my score" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Current Win Streak")).not.toBeInTheDocument();
  });

  describe("returning to the page", () => {
    it("restores progress on the same day", () => {
      const firstVisit = renderGame();
      guess("apple");
      firstVisit.unmount();

      renderGame();

      expect(screen.getByTestId("GuessedWord")).toHaveTextContent("apple");
      expect(screen.getAllByTestId("liveMeter")).toHaveLength(5);
    });

    it.each([
      [
        "on a new day",
        { gameState: { ...initialState.gameState, dayOfPlay: 43 } },
      ],
      ["for an archived game", { archivedGame: true }],
    ])("starts fresh %s", (_, overrides) => {
      const firstVisit = renderGame();
      guess("apple");
      firstVisit.unmount();

      renderGame(overrides);

      expect(screen.queryByTestId("GuessedWord")).not.toBeInTheDocument();
      expect(screen.getAllByTestId("liveMeter")).toHaveLength(6);
    });
  });
});
