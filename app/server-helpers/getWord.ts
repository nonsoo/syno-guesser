import type {
  ResData,
  TriggerWord,
  WordListTheme,
} from "@/utils/types/projectTypes";

import { cacheLife, cacheTag } from "next/cache";

import fetchData from "@/utils/helpers/fetchData";
import getWordOftheDay from "@/utils/helpers/newDay";

export const getWordOfTheDay = async (
  date: string,
  theme: WordListTheme,
): Promise<{
  synonyms: string[];
  wordOfDay: string;
  trgWords: string[];
  offsetDate: number;
}> => {
  "use cache";
  cacheLife("hours");
  cacheTag("word-of-the-day");

  const plainDate = Temporal.PlainDate.from(date);
  const { wordOfDay, offsetDate } = getWordOftheDay(plainDate, theme);

  try {
    const resData = await Promise.all([
      fetchData<(ResData | string)[]>(
        `https://www.dictionaryapi.com/api/v3/references/thesaurus/json/${wordOfDay}?key=${process.env.DICT_API_KEY}`,
      ),
      fetchData<TriggerWord[]>(
        `https://api.datamuse.com/words?rel_trg=${wordOfDay}`,
      ),
    ]);

    const synonymsResponse = resData[0];
    const triggerWordResponse = resData[1];

    if (typeof synonymsResponse[0] === "string") {
      const synonyms: string[] = [];
      let trgWords: string[] = [];

      if (triggerWordResponse.length !== 0) {
        trgWords = triggerWordResponse.map((trgWord) => trgWord.word);
      }

      return {
        synonyms,
        wordOfDay,
        trgWords,
        offsetDate,
      };
    }

    const cleanData = synonymsResponse.filter(
      (obj): obj is ResData =>
        typeof obj !== "string" && obj.meta?.id === wordOfDay,
    );

    const allSynonyms = cleanData.flatMap((obj) => obj.meta.syns).flat();
    const uniqueSynonyms = Array.from(new Set(allSynonyms));
    const trgWords = triggerWordResponse.map((trgWord) => trgWord.word);

    return { synonyms: uniqueSynonyms, wordOfDay, trgWords, offsetDate };
  } catch {
    const synonyms: string[] = [];
    const trgWords: string[] = [];

    return {
      synonyms,
      wordOfDay,
      trgWords,
      offsetDate,
    };
  }
};
