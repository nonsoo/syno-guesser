"use client";

import type { GameStatisticsStore } from "@/utils/store/GameStatisticsStore/GameStatisticsStore.types";
import type { EndgameProps } from "@/utils/types/projectTypes";

import { startTransition } from "react";

import { useStore } from "zustand";

import EndGame from "@/app/components/EndGame";
import Alert from "@/Components/Alert";
import MyLives from "@/Components/myLives";
import SynonymsComponent from "@/Components/Synonyms";
import styles from "@/styles/Home.module.css";
import { GetGameContext } from "@/utils/context/GameContext";
import useAlert from "@/utils/hooks/useAlert";

interface GameProps {
  triggerWords: string[];
}

type GameOverProps = Omit<
  EndgameProps,
  "gamesPlayed" | "winStreak" | "maxWinStreak"
> & {
  gameStatisticsStore: GameStatisticsStore;
};

type GameOverWithStatisticsProps = Omit<
  GameOverProps,
  "gameStatisticsStore"
> & {
  gameStatisticsStore: NonNullable<GameStatisticsStore>;
};

const GameOverWithStatistics = ({
  gameStatisticsStore,
  ...props
}: GameOverWithStatisticsProps) => {
  const gamesPlayed = useStore(gameStatisticsStore, (state) => state.gamesPlayed);
  const winStreak = useStore(gameStatisticsStore, (state) => state.winStreak);
  const maxWinStreak = useStore(
    gameStatisticsStore,
    (state) => state.maxWinStreak,
  );

  return (
    <EndGame
      {...props}
      gamesPlayed={gamesPlayed}
      winStreak={winStreak}
      maxWinStreak={maxWinStreak}
    />
  );
};

const GameOver = ({
  gameStatisticsStore,
  ...props
}: GameOverProps) => {
  if (gameStatisticsStore) {
    return (
      <GameOverWithStatistics
        {...props}
        gameStatisticsStore={gameStatisticsStore}
      />
    );
  }

  return (
    <EndGame
      {...props}
      gamesPlayed={null}
      winStreak={null}
      maxWinStreak={null}
    />
  );
};

const Game = ({ triggerWords }: GameProps) => {
  const { gameStatisticsStore, gameStore, theme } = GetGameContext();

  const myLives = useStore(gameStore, (state) => state.myLives);
  const guessLst = useStore(gameStore, (state) => state.guessLst);
  const synonyms = useStore(gameStore, (state) => state.synonyms);
  const secretWord = useStore(gameStore, (state) => state.wordOfDay);
  const gameState = useStore(gameStore, (state) => state.gameState);
  const availableHints = useStore(gameStore, (state) => state.availableHints);
  const archivedGame = useStore(gameStore, (state) => state.archivedGame);
  const onGuess = useStore(gameStore, (state) => state.onGuess);
  const getHint = useStore(gameStore, (state) => state.getHint);

  const [showAlert, triggerAlert] = useAlert();

  return (
    <>
      <main className={styles.GuesserCon}>
        {gameState.status === "ended" ? (
          <GameOver
            gameStatisticsStore={gameStatisticsStore}
            secretWord={secretWord}
            winState={gameState.winState === "win"}
            myGuesses={guessLst}
            archivedGame={archivedGame}
          >
            <SynonymsComponent synos={synonyms} />
            <MyLives numLives={myLives} />
          </GameOver>
        ) : (
          <>
            <SynonymsComponent synos={synonyms} />

            <section className={styles.GuessedWords}>
              {guessLst.map((word) => (
                <p
                  key={word.id}
                  className={styles.GuessedWords__word}
                  style={{ backgroundColor: word.statusColour }}
                  data-testid="GuessedWord"
                >
                  {word.word}
                </p>
              ))}
            </section>
            <div className={styles.AlertContainer}>
              {showAlert && <Alert notification="Not in word list" />}
            </div>
            <form
              className={styles.guessingForm}
              action={(data: FormData) => {
                const myGuess = data.get("myGuess") as string;
                onGuess({
                  myGuess,
                  triggerWords,
                  action: triggerAlert,
                  theme,
                });
              }}
              data-testid="formSubmit"
            >
              <label htmlFor="myGuess" className={styles.guessingLabel}>
                Enter a word
              </label>
              <input
                type="text"
                maxLength={20}
                id="myGuess"
                name="myGuess"
                className={styles.guessingForm__text_field}
                autoFocus={true}
              />
            </form>
            <section className={styles.Hints}>
              <MyLives numLives={myLives} />

              <button
                className={styles.Hints_btn}
                onClick={() => startTransition(getHint)}
                disabled={availableHints.length === 0}
              >
                New Hint
              </button>
            </section>
          </>
        )}
      </main>
      {availableHints.length === 0 && synonyms.length <= 3 && (
        <p className={styles.Disclamer}>
          Looks like the secret word today does not have any synonyms. You can
          try your luck to guess the word unaided or come back tomorrow for a
          new word.
        </p>
      )}
    </>
  );
};

export default Game;
