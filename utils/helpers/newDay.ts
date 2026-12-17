import type { WordListTheme } from "../types/projectTypes";

import { wordListThemes } from "../constants/word-lists";
import { GAME_TIME_ZONE } from "./dates";

export const getOffsetDay = (
  baseLineDate: Temporal.PlainDate,
  currDate: Temporal.PlainDate,
): number => {
  return Math.abs(
    baseLineDate.until(currDate, { largestUnit: "days" }).days,
  );
};

export const isValidArchivedWordListDate = (
  date: Temporal.PlainDate,
  theme: WordListTheme,
): boolean => {
  const { startDate, endDate } = wordListThemes[theme];

  return (
    Temporal.PlainDate.compare(
      date,
      Temporal.Now.plainDateISO(GAME_TIME_ZONE),
    ) < 0 &&
    Temporal.PlainDate.compare(date, startDate) >= 0 &&
    (!endDate || Temporal.PlainDate.compare(date, endDate) <= 0)
  );
};

const getTodaysWord = (
  date: Temporal.PlainDate,
  theme: WordListTheme,
): { wordOfDay: string; offsetDate: number } => {
  // calculate todays date in days and then have an offest value
  // The day are going to be used in index the wordLst, therefore,
  // everyday a new word is going to be selected from the word list
  // _________________

  // We first need to calculate the todays date and express it as days
  // then create an offset value so that the index starts at 0
  // and then index the word lst for that specific index to get the
  // word for the day and then return that from this function

  const wordLst = wordListThemes[theme];

  const indexArray =
    getOffsetDay(wordLst.startDate, date) % wordLst.themeList.length;

  const wordOfDay = wordLst.themeList[indexArray];

  return { wordOfDay, offsetDate: indexArray };
};

export default getTodaysWord;
