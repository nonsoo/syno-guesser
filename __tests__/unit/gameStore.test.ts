import type { GameState } from "@/utils/store/GameStore/gameStore.types";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { shareClueless } from "@/utils/helpers/share-clueless";
import { mockGame } from "@/utils/mocks/game.mock";
import { createGameStatisticsStore } from "@/utils/store/GameStatisticsStore/GameStatisticsStore";
import { createGameStore } from "@/utils/store/GameStore/gameStore";

const WARM = "hsl(111, 32%, 38%)";
const COLD = "hsl(0, 84%, 68%)";
const DAY = mockGame.initialState.gameState.dayOfPlay;

// A player who already won yesterday, so today's result visibly changes the streak.
const startGame = (overrides: Partial<GameState> = {}) => {
  const statistics = createGameStatisticsStore(false, DAY)!;
  statistics.getState().setGameStatistics(true, DAY - 1);

  const store = createGameStore({
    initialState: { ...mockGame.initialState, ...overrides },
    gameStatisticsStore: statistics,
  });
  const onRejected = vi.fn();
  const guess = (myGuess: string) =>
    store.getState().onGuess({
      myGuess,
      triggerWords: mockGame.triggerWords,
      theme: "random-list",
      action: onRejected,
    });

  return { store, statistics, guess, onRejected };
};

describe("playing a game", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("guessing", () => {
    it("wins when the secret word is guessed, ignoring case and spaces", () => {
      const { store, guess } = startGame();

      guess("  HAPPY ");

      expect(store.getState().gameState).toMatchObject({
        status: "ended",
        winState: "win",
      });
      expect(store.getState().myLives).toBe(6);
    });

    it.each([
      ["a shown synonym", "cheerful"],
      ["a hidden hint", "delighted"],
      ["a related word", "sorrow"],
    ])("marks %s as warm", (_, word) => {
      const { store, guess } = startGame();

      guess(word);

      expect(store.getState().guessLst).toMatchObject([
        { word, statusColour: WARM },
      ]);
    });

    it("marks an unrelated word as cold and costs a life", () => {
      const { store, guess } = startGame();

      guess("apple");

      expect(store.getState().guessLst).toMatchObject([
        { word: "apple", statusColour: COLD },
      ]);
      expect(store.getState().myLives).toBe(5);
    });

    it("rejects an unknown word without costing a life", () => {
      const { store, guess, onRejected } = startGame();

      guess("notarealwordatall");

      expect(onRejected).toHaveBeenCalledTimes(1);
      expect(store.getState().guessLst).toEqual([]);
      expect(store.getState().myLives).toBe(6);
    });

    it("ignores a blank guess", () => {
      const { store, guess, onRejected } = startGame();

      guess("   ");

      expect(onRejected).not.toHaveBeenCalled();
      expect(store.getState().guessLst).toEqual([]);
      expect(store.getState().myLives).toBe(6);
    });

    it("loses on the last life, not before", () => {
      const { store, guess } = startGame({ myLives: 2 });

      guess("apple");
      expect(store.getState().gameState.status).toBe("in-progress");

      guess("apple");
      expect(store.getState().gameState).toMatchObject({
        status: "ended",
        winState: "lose",
      });
    });

    it("ignores guesses once the game has ended", () => {
      const { store, guess } = startGame();
      guess("happy");

      guess("apple");

      expect(store.getState().guessLst).toHaveLength(1);
      expect(store.getState().myLives).toBe(6);
    });
  });

  describe("taking a hint", () => {
    it("reveals the next hint in exchange for a life", () => {
      const { store } = startGame({ availableHints: ["glad", "sunny"] });

      store.getState().getHint();

      expect(store.getState().synonyms).toContain("glad");
      expect(store.getState().availableHints).toEqual(["sunny"]);
      expect(store.getState().myLives).toBe(5);
    });

    it("costs nothing when there are no hints left", () => {
      const { store } = startGame({ availableHints: [] });

      store.getState().getHint();

      expect(store.getState().myLives).toBe(6);
      expect(store.getState().synonyms).toEqual(
        mockGame.initialState.synonyms,
      );
    });

    it("loses when the hint uses the last life", () => {
      const { store, statistics } = startGame({ myLives: 1 });

      store.getState().getHint();

      expect(store.getState().gameState).toMatchObject({
        status: "ended",
        winState: "lose",
      });
      expect(statistics.getState().winStreak).toBe(0);
    });
  });

  describe("statistics", () => {
    it.each([
      ["extends the streak after a daily win", "happy", 2],
      ["resets the streak after a daily loss", "apple", 0],
    ])("%s", (_, word, winStreak) => {
      const { statistics, guess } = startGame({ myLives: 1 });

      guess(word);

      expect(statistics.getState()).toMatchObject({
        gamesPlayed: 2,
        winStreak,
      });
    });

    it.each(["happy", "apple"])(
      "are not affected by an archived game (guessing %s)",
      (word) => {
        const { statistics, guess } = startGame({
          myLives: 1,
          archivedGame: true,
        });

        guess(word);

        expect(statistics.getState()).toMatchObject({
          gamesPlayed: 1,
          winStreak: 1,
        });
      },
    );
  });

  it("leaves statistics alone when a hint loses an archived game", () => {
    const { store, statistics } = startGame({
      myLives: 1,
      archivedGame: true,
    });

    store.getState().getHint();

    expect(statistics.getState()).toMatchObject({
      gamesPlayed: 1,
      winStreak: 1,
    });
  });

  describe("sharing a result", () => {
    it("shows one box per guess, without revealing any words", () => {
      const { store, guess } = startGame({ myLives: 2 });
      guess("cheerful");
      guess("apple");

      expect(shareClueless(store)).toBe(
        `Clueless #${DAY} \n🟩🟥\nhttps://cluelesswords.com`,
      );
    });

    it.each([
      ["first", ["happy"], "✅"],
      ["second", ["apple", "happy"], "🟥✅"],
      ["third", ["apple", "cheerful", "happy"], "🟥🟩✅"],
    ])("ticks the winning box on a %s-guess win", (_, words, boxes) => {
      const { store, guess } = startGame();
      words.forEach(guess);

      expect(shareClueless(store)).toBe(
        `Clueless #${DAY} \n${boxes}\nhttps://cluelesswords.com`,
      );
    });

    it("adds a lock when the word had no synonyms", () => {
      const { store, guess } = startGame({
        myLives: 1,
        synonyms: [],
        availableHints: [],
      });
      guess("apple");

      expect(shareClueless(store)).toBe(
        `Clueless #${DAY} 🔏 \n🟥\nhttps://cluelesswords.com`,
      );
    });
  });
});
