import type { WordListTheme } from "@/utils/types/projectTypes";

import { cacheLife, cacheTag } from "next/cache";

import generateInitialSynonymsList from "@/utils/helpers/get-initial-synonyms-lst";
import randomizeHint from "@/utils/helpers/randomizeHints";
import { GameState } from "@/utils/store/GameStore/gameStore.types";

import { getWordOfTheDay } from "./getWord";

export const setupGame = async (config: {
  gameDate: string;
  theme: WordListTheme;
  today: string;
}): Promise<{ initialState: GameState; triggerWords: string[] }> => {
  "use cache";
  cacheLife("hours");
  cacheTag("word-of-the-day");

  const gameDate = Temporal.PlainDate.from(config.gameDate);
  const currentDate = Temporal.PlainDate.from(config.today);
  const words = await getWordOfTheDay(gameDate, config.theme);

  const initialSynonyms = generateInitialSynonymsList(words.synonyms);
  const availableHints = randomizeHint(
    words.synonyms.filter((synonym) => !initialSynonyms.includes(synonym)),
  );

  const initialState = {
    wordOfDay: words.wordOfDay.trim().toLowerCase(),
    availableHints,
    myLives: 6,
    guessLst: [],
    synonyms: initialSynonyms,
    gameState: {
      status: "in-progress",
      winState: "none",
      dayOfPlay: words.offsetDate,
    },
    archivedGame: Temporal.PlainDate.compare(gameDate, currentDate) !== 0,
  } satisfies GameState;

  return {
    initialState,
    triggerWords: words.trgWords,
  };
};
