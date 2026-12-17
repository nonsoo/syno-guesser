import { redirect } from "next/navigation";

import DailyGame from "@/app/components/DailyGame";
import InvalidWordListTheme from "@/app/components/InvalidWordListTheme";
import DateForm from "@/Components/Modals/CluelessArchive/DateForm";
import {
  resolveWordListTheme,
  wordListThemes,
} from "@/utils/constants/word-lists";
import { GAME_TIME_ZONE } from "@/utils/helpers/dates";

import styles from "./PackGame.module.css";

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
    if (Temporal.PlainDate.compare(today, startDate) < 0) {
      redirect("/");
    }
    if (endDate && Temporal.PlainDate.compare(today, endDate) > 0) {
      return (
        <section className={styles.endedPack}>
          <h2 className={styles.title}>{wordListThemes[theme].name} has ended</h2>
          <p className={styles.description}>
            There are no new words to find in this pack, but you can replay past
            games from the archive.
          </p>
          <DateForm initialTheme={theme} />
        </section>
      );
    }
  }

  return <DailyGame theme={theme} />;
};

export default PackGame;
