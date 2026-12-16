import { redirect } from "next/navigation";

import Game from "@/app/components/Game";
import InvalidWordListTheme from "@/app/components/InvalidWordListTheme";
import { setupGame } from "@/app/server-helpers/setupGame";
import { resolveWordListTheme } from "@/utils/constants/word-lists";
import GameProvider from "@/utils/context/GameContext";
import { isValidArchivedWordListDate } from "@/utils/helpers/newDay";

interface Props {
  params: Promise<{ date: string }>;
  searchParams?: Promise<{ pack?: string }>;
}

const ArchivedGame = async (props: Props) => {
  const { date } = await props.params;
  const searchParams = props.searchParams ? await props.searchParams : {};
  const theme = resolveWordListTheme(searchParams.pack);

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

  const { initialState, triggerWords } = await setupGame(archivedDate, theme);

  return (
    <GameProvider initialState={initialState} hasAccount={false} theme={theme}>
      <Game triggerWords={triggerWords} />
    </GameProvider>
  );
};

export default ArchivedGame;
