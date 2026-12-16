import { redirect } from "next/navigation";

import Game from "@/app/components/Game";
import InvalidWordListTheme from "@/app/components/InvalidWordListTheme";
import { setupGame } from "@/app/server-helpers/setupGame";
import { resolveWordListTheme } from "@/utils/constants/word-lists";
import GameProvider from "@/utils/context/GameContext";
import { GAME_TIME_ZONE } from "@/utils/helpers/dates";
import { isValidArchivedWordListDate } from "@/utils/helpers/newDay";

interface Props {
  params: Promise<{ date: string }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

const ArchivedGame = async (props: Props) => {
  const { date } = await props.params;
  const { pack } = (await props.searchParams) || {};

  const theme = Array.isArray(pack) ? null : resolveWordListTheme(pack);

  console.log(
    "ArchivedGame: date:",
    date,
    "theme:",
    theme,
    "searchParams:",
    pack,
  );

  if (theme === null) {
    return <InvalidWordListTheme />;
  }

  let archivedDate: Temporal.PlainDate;
  try {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new RangeError("Invalid archive date");
    }
    archivedDate = Temporal.PlainDate.from(date);
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    redirect("/");
  }

  if (!isValidArchivedWordListDate(archivedDate, theme)) {
    redirect("/");
  }

  const today = Temporal.Now.plainDateISO(GAME_TIME_ZONE);
  const { initialState, triggerWords } = await setupGame({
    gameDate: archivedDate.toString(),
    theme,
    today: today.toString(),
  });

  return (
    <GameProvider
      key={`${archivedDate.toString()}-${theme}`}
      initialState={initialState}
      hasAccount={false}
      theme={theme}
    >
      <Game triggerWords={triggerWords} />
    </GameProvider>
  );
};

export default ArchivedGame;
