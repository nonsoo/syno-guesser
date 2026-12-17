import type {
  WordListSetMap,
  WordListThemeConstant,
  WordListThemes,
} from "../types/projectTypes";

import AroundTheWorldWordLst from "@/utils/constants/word-packs/aroundTheWorldWordLst.json";
import EverydayObjectsWordLst from "@/utils/constants/word-packs/everydayObjectsWordLst.json";
import FoodAndDrinkWordLst from "@/utils/constants/word-packs/foodAndDrinkWordLst.json";
import HalloweenWordLst from "@/utils/constants/word-packs/halloweenWordLst.json";
import ScienceAndSpaceWordLst from "@/utils/constants/word-packs/scienceAndSpaceWordLst.json";
import WordLst from "@/utils/constants/word-packs/shufflewordLst.json";
import SummerWordLst from "@/utils/constants/word-packs/summerWordLst.json";
import ValentinesWordLst from "@/utils/constants/word-packs/valentinesWordLst.json";
import WinterWordLst from "@/utils/constants/word-packs/winterWordLst.json";
import "@/utils/helpers/ensure-temporal";
import { GAME_TIME_ZONE } from "@/utils/helpers/dates";

const WordLstMap = {
  "random-list": {
    name: "Random List",
    description: "A broad mix of words from the everyday list.",
    themeList: WordLst,
    startDate: Temporal.PlainDate.from("2022-07-19"),
    endDate: undefined,
  },
  "winter-2026": {
    name: "Winter 2026",
    description:
      "A festive collection of words inspired by Christmas and the winter holiday season.",
    themeList: WinterWordLst,
    startDate: Temporal.PlainDate.from("2026-12-25"),
    endDate: Temporal.PlainDate.from("2027-01-02"),
  },
  "valentines-2027": {
    name: "Valentine's Day 2027",
    description:
      "A warm collection of words inspired by love, affection, and Valentine's Day.",
    themeList: ValentinesWordLst,
    startDate: Temporal.PlainDate.from("2027-02-01"),
    endDate: Temporal.PlainDate.from("2027-02-16"),
  },
  "summer-2027": {
    name: "Summer 2027",
    description:
      "A sunny collection of words inspired by beaches, travel, and outdoor adventures.",
    themeList: SummerWordLst,
    startDate: Temporal.PlainDate.from("2027-06-01"),
    endDate: Temporal.PlainDate.from("2027-09-05"),
  },
  "halloween-2027": {
    name: "Halloween 2027",
    description:
      "A spooky collection of words inspired by mysteries, monsters, and Halloween.",
    themeList: HalloweenWordLst,
    startDate: Temporal.PlainDate.from("2027-10-01"),
    endDate: Temporal.PlainDate.from("2027-11-01"),
  },
  "food-and-drink": {
    name: "Food & Drink",
    description:
      "A flavorful collection of words inspired by ingredients, dishes, and cooking.",
    themeList: FoodAndDrinkWordLst,
    startDate: Temporal.PlainDate.from("2027-01-01"),
    endDate: undefined,
  },
  "around-the-world": {
    name: "Around the World",
    description:
      "A worldly collection of words inspired by geography, landmarks, and travel.",
    themeList: AroundTheWorldWordLst,
    startDate: Temporal.PlainDate.from("2027-02-01"),
    endDate: undefined,
  },
  "science-and-space": {
    name: "Science & Space",
    description:
      "A curious collection of words inspired by space, nature, and discovery.",
    themeList: ScienceAndSpaceWordLst,
    startDate: Temporal.PlainDate.from("2027-02-01"),
    endDate: undefined,
  },
  "everyday-objects": {
    name: "Everyday Objects",
    description:
      "A familiar collection of words inspired by things at home, school, and work.",
    themeList: EverydayObjectsWordLst,
    startDate: Temporal.PlainDate.from("2027-03-01"),
    endDate: undefined,
  },
} as const satisfies WordListThemeConstant;

export const wordListThemes = Object.freeze(WordLstMap);

export const isWordListTheme = (
  theme: string,
): theme is keyof typeof wordListThemes => Object.hasOwn(wordListThemes, theme);

export const resolveWordListTheme = (
  theme?: string,
): keyof typeof wordListThemes | null => {
  if (theme === undefined) return "random-list";

  return isWordListTheme(theme) ? theme : null;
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

export const getAvailableWordPacks = (
  today: Temporal.PlainDate = Temporal.Now.plainDateISO(GAME_TIME_ZONE),
): Array<[string, (typeof wordListThemes)[keyof typeof wordListThemes]]> =>
  Object.entries(wordListThemes).filter(
    ([theme, { startDate }]) =>
      theme !== "random-list" &&
      Temporal.PlainDate.compare(today, startDate) >= 0,
  );
