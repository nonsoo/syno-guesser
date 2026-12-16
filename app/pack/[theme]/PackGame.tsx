import { redirect } from "next/navigation";

import DailyGame from "@/app/components/DailyGame";
import InvalidWordListTheme from "@/app/components/InvalidWordListTheme";
import {
  resolveWordListTheme,
  wordListThemes,
} from "@/utils/constants/word-lists";
import { GAME_TIME_ZONE } from "@/utils/helpers/dates";

interface Props {
  params: Promise<{ theme: string }>;
}

const PackGame = async ({ params }: Props) => {
  const { theme: themeParam } = await params;
  const theme = resolveWordListTheme(themeParam);

  if (theme === null) {
    return <InvalidWordListTheme />;
  }

  const today = Temporal.Now.plainDateISO(GAME_TIME_ZONE);
  if (theme !== "random-list") {
    const { startDate, endDate } = wordListThemes[theme];
    if (
      Temporal.PlainDate.compare(today, startDate) < 0 ||
      (endDate && Temporal.PlainDate.compare(today, endDate) > 0)
    ) {
      redirect("/");
    }
  }

  return <DailyGame theme={theme} />;
};

export default PackGame;
