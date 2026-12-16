"use client";

import "@/utils/helpers/ensure-temporal";

import type { WordListTheme } from "@/utils/types/projectTypes";

import { useRouter } from "next/navigation";

import { startTransition, useState } from "react";

import DateSelector from "@/Components/DateSelector/DateSelector";
import styles from "@/styles/CluelessArchive.module.css";
import { CLUELESS_ARCHIVE_MODAL_ID } from "@/utils/constants/id-constants";
import {
  isWordListTheme,
  wordListThemes,
} from "@/utils/constants/word-lists";
import { GAME_TIME_ZONE, getRandomDateByDay } from "@/utils/helpers/dates";

const DateForm = () => {
  const today = Temporal.Now.plainDateISO(GAME_TIME_ZONE);
  const yesterday = today.subtract({ days: 1 });
  const [selectedTheme, setSelectedTheme] =
    useState<WordListTheme>("random-list");
  const [selectedDate, setSelectedDate] = useState(yesterday);
  const { startDate: fromDate, endDate } = wordListThemes[selectedTheme];
  const toDate =
    endDate && Temporal.PlainDate.compare(endDate, yesterday) < 0
      ? endDate
      : yesterday;
  const hasArchivedDates =
    Temporal.PlainDate.compare(fromDate, toDate) <= 0;

  const formattedDate = selectedDate.toString();

  const router = useRouter();
  const archiveUrl = (date: string) =>
    selectedTheme === "random-list"
      ? `/archive/${date}`
      : `/archive/${date}?pack=${selectedTheme}`;

  const handleThemeChange = (theme: WordListTheme) => {
    setSelectedTheme(theme);
    const themeDates = wordListThemes[theme];
    const latestDate =
      themeDates.endDate &&
      Temporal.PlainDate.compare(themeDates.endDate, yesterday) < 0
        ? themeDates.endDate
        : yesterday;

    if (Temporal.PlainDate.compare(themeDates.startDate, latestDate) > 0) {
      setSelectedDate(themeDates.startDate);
    } else if (
      Temporal.PlainDate.compare(selectedDate, themeDates.startDate) < 0 ||
      Temporal.PlainDate.compare(selectedDate, latestDate) > 0
    ) {
      setSelectedDate(latestDate);
    }
  };

  return (
    <form className={styles.Modal__form}>
      <label>
        Word pack{" "}
        <select
          value={selectedTheme}
          onChange={(event) => {
            const theme = event.target.value;
            if (isWordListTheme(theme)) handleThemeChange(theme);
          }}
        >
          {Object.entries(wordListThemes).map(([theme, { name }]) => (
            <option key={theme} value={theme}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {hasArchivedDates ? (
        <>
          <DateSelector
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            fromDate={fromDate}
            toDate={toDate}
            disabledRange={{ before: fromDate, after: toDate }}
          />
          <section className={styles.btnGroups}>
            <button
              type="button"
              className={styles.Modal__submitBtn}
              popoverTarget={CLUELESS_ARCHIVE_MODAL_ID}
              popoverTargetAction="hide"
              onClick={() =>
                startTransition(() => {
                  router.push(archiveUrl(formattedDate));
                })
              }
            >
              Play Archived Game
            </button>
            <button
              type="button"
              className={styles.Modal__submitBtn}
              popoverTarget={CLUELESS_ARCHIVE_MODAL_ID}
              popoverTargetAction="hide"
              onClick={() =>
                startTransition(() => {
                  const randomDay = getRandomDateByDay(fromDate, toDate);
                  router.push(archiveUrl(randomDay));
                })
              }
            >
              Play Random Day
            </button>
          </section>
        </>
      ) : (
        <p>No archived games are available for this word pack yet.</p>
      )}
    </form>
  );
};

export default DateForm;
