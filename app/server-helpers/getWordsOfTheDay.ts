import type { WordListTheme } from "@/utils/types/projectTypes";

import { cacheLife, cacheTag } from "next/cache";

import { wordListThemes } from "@/utils/constants/word-lists";

import { getWordOfTheDay } from "./getWord";

export interface PackWordOfTheDay {
  name: string;
  data: {
    synonyms: string[];
    wordOfDay: string;
    trgWords: string[];
    offsetDate: number;
  };
}

const isPackPlayable = (
  pack: WordListTheme,
  date: Temporal.PlainDate,
): boolean => {
  const { startDate, endDate } = wordListThemes[pack];

  return (
    Temporal.PlainDate.compare(date, startDate) >= 0 &&
    (!endDate || Temporal.PlainDate.compare(date, endDate) <= 0)
  );
};

export const getWordsOfTheDay = async (
  isoDate: string,
): Promise<Partial<Record<WordListTheme, PackWordOfTheDay>>> => {
  "use cache: remote";
  cacheTag("cluesless-api-word-of-the-day");
  cacheLife("days");

  const date = Temporal.PlainDate.from(isoDate);

  const entries = await Promise.all(
    (Object.keys(wordListThemes) as WordListTheme[])
      .filter((pack) => isPackPlayable(pack, date))
      .map(async (pack) => {
        const data = await getWordOfTheDay(date, pack);

        data.synonyms = data.synonyms.slice(0, 10);
        data.trgWords = data.trgWords.slice(0, 10);
        return [
          pack,
          {
            name: wordListThemes[pack].name,
            data,
          },
        ] as const;
      }),
  );

  return Object.fromEntries(entries);
};
