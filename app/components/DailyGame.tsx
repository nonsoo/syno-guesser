import type { WordListTheme } from "@/utils/types/projectTypes";

import GameProvider from "@/utils/context/GameContext";
import { GAME_TIME_ZONE } from "@/utils/helpers/dates";

import { setupGame } from "../server-helpers/setupGame";
import Game from "./Game";

interface Props {
  theme?: WordListTheme;
}

const DailyGame = async ({ theme = "random-list" }: Props) => {
  const today = Temporal.Now.plainDateISO(GAME_TIME_ZONE);
  const { initialState, triggerWords } = await setupGame({
    gameDate: today.toString(),
    theme,
    today: today.toString(),
  });

  return (
    <GameProvider initialState={initialState} hasAccount={false} theme={theme}>
      <Game triggerWords={triggerWords} />
    </GameProvider>
  );
};

export default DailyGame;
