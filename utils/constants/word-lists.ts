import type {
  WordListSetMap,
  WordListThemeConstant,
  WordListThemes,
} from "../types/projectTypes";

import WordLst from "@/utils/constants/word-packs/shufflewordLst.json";
import WinterWordLst from "@/utils/constants/word-packs/winterWordLst.json";
import "@/utils/helpers/ensure-temporal";

const WordLstMap = {
  "random-list": {
    name: "Random List",
    themeList: WordLst,
    startDate: Temporal.PlainDate.from("2022-07-19"),
    endDate: undefined,
  },
  "winter-2026": {
    name: "Winter 2026",
    themeList: WinterWordLst,
    startDate: Temporal.PlainDate.from("2026-12-25"),
    endDate: Temporal.PlainDate.from("2027-02-01"),
  },
} as const satisfies WordListThemeConstant;

export const wordListThemes = Object.freeze(WordLstMap);

export const isWordListTheme = (
  theme: string,
): theme is keyof typeof wordListThemes => Object.hasOwn(wordListThemes, theme);

export const resolveWordListTheme = (
  theme?: string,
): keyof typeof wordListThemes => {
  if (theme === undefined) return "random-list";
  return isWordListTheme(theme) ? theme : "random-list";
};

const createWordListSetMap = (obj: WordListThemes): WordListSetMap => {
  return new Map(
    Object.entries(obj).map(([key, value]) => [
      key as keyof WordListThemes,
      new Set(value.themeList),
    ]),
  );
};

let wordListSetMap: WordListSetMap | null = null;

export const createCachedWordListSetMap = (): WordListSetMap => {
  if (!wordListSetMap) {
    wordListSetMap = createWordListSetMap(wordListThemes);
  }
  return wordListSetMap;
};
