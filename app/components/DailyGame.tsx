import { connection } from "next/server";

import InvalidWordListTheme from "@/app/components/InvalidWordListTheme";
import {
  resolveWordListTheme,
  wordListThemes,
} from "@/utils/constants/word-lists";
import GameProvider from "@/utils/context/GameContext";
import { GAME_TIME_ZONE } from "@/utils/helpers/dates";

import { setupGame } from "../server-helpers/setupGame";
import Game from "./Game";

interface Props {
  searchParams?: Promise<{ theme?: string }>;
}

const DailyGame = async ({ searchParams }: Props) => {
  const [resolvedSearchParams] = await Promise.all([
    searchParams ?? Promise.resolve({ theme: undefined }),
    connection(),
  ]);
  const { theme: themeParam } = resolvedSearchParams;
  const today = Temporal.Now.plainDateISO(GAME_TIME_ZONE);
  let theme = resolveWordListTheme(themeParam);

  if (theme === null) {
    return <InvalidWordListTheme />;
  }

  if (theme !== "random-list") {
    const { startDate, endDate } = wordListThemes[theme];
    if (
      Temporal.PlainDate.compare(today, startDate) < 0 ||
      (endDate && Temporal.PlainDate.compare(today, endDate) > 0)
    ) {
      theme = "random-list";
    }
  }

  const { initialState, triggerWords } = await setupGame(today, theme);

  return (
    <GameProvider initialState={initialState} hasAccount={false} theme={theme}>
      <Game triggerWords={triggerWords} />
    </GameProvider>
  );
};

export default DailyGame;
