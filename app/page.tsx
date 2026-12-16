import { connection } from "next/server";

import {
  resolveWordListTheme,
  wordListThemes,
} from "@/utils/constants/word-lists";
import GameProvider from "@/utils/context/GameContext";
import { GAME_TIME_ZONE } from "@/utils/helpers/dates";

import Game from "./components/Game";
import { setupGame } from "./server-helpers/setupGame";

interface Props {
  searchParams?: Promise<{ theme?: string }>;
}

const RootPage = async ({ searchParams }: Props = {}) => {
  await connection();

  const { theme: themeParam } = (await searchParams) ?? {};
  const today = Temporal.Now.plainDateISO(GAME_TIME_ZONE);
  let theme = resolveWordListTheme(themeParam);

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

export default RootPage;
