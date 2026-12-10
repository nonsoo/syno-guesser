import type {
  ResData,
  TriggerWord,
  WordListTheme,
} from "@/utils/types/projectTypes";

import fetchData from "@/utils/helpers/fetchData";
import getWordOftheDay from "@/utils/helpers/newDay";

export const getWordOfTheDay = async (
  date: Temporal.PlainDate,
  theme: WordListTheme,
): Promise<{
  synonyms: string[];
  wordOfDay: string;
  trgWords: string[];
  offsetDate: number;
}> => {
  const { wordOfDay, offsetDate } = getWordOftheDay(date, theme);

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
