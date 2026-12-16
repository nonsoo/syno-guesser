import { redirect } from "next/navigation";
import { connection } from "next/server";

import Game from "@/app/components/Game";
import { setupGame } from "@/app/server-helpers/setupGame";
import {
  resolveWordListTheme,
  wordListThemes,
} from "@/utils/constants/word-lists";
import GameProvider from "@/utils/context/GameContext";
import { GAME_TIME_ZONE } from "@/utils/helpers/dates";

export const instant = false;

interface Props {
  params: Promise<{ theme: string }>;
}

const WordPackPage = async ({ params }: Props) => {
  await connection();

  const { theme: themeParam } = await params;
  const theme = resolveWordListTheme(themeParam);
  if (theme === null) redirect("/");

  const today = Temporal.Now.plainDateISO(GAME_TIME_ZONE);
  const { startDate, endDate } = wordListThemes[theme];

  if (
    Temporal.PlainDate.compare(today, startDate) < 0 ||
    (endDate && Temporal.PlainDate.compare(today, endDate) > 0)
  ) {
    redirect("/");
  }

  const { initialState, triggerWords } = await setupGame(today, theme);

  return (
    <GameProvider initialState={initialState} hasAccount={false} theme={theme}>
      <Game triggerWords={triggerWords} />
    </GameProvider>
  );
};

export default WordPackPage;
