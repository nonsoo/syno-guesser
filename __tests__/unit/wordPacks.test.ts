import { describe, expect, it } from "vitest";

import AroundTheWorldWordLst from "@/utils/constants/word-packs/aroundTheWorldWordLst.json";
import EverydayObjectsWordLst from "@/utils/constants/word-packs/everydayObjectsWordLst.json";
import FoodAndDrinkWordLst from "@/utils/constants/word-packs/foodAndDrinkWordLst.json";
import HalloweenWordLst from "@/utils/constants/word-packs/halloweenWordLst.json";
import ScienceAndSpaceWordLst from "@/utils/constants/word-packs/scienceAndSpaceWordLst.json";
import SummerWordLst from "@/utils/constants/word-packs/summerWordLst.json";
import ValentinesWordLst from "@/utils/constants/word-packs/valentinesWordLst.json";
import WinterWordLst from "@/utils/constants/word-packs/winterWordLst.json";

const getDerivativeRoot = (word: string): string => {
  for (const suffix of [
    "ization",
    "ingly",
    "ation",
    "ments",
    "ment",
    "ness",
    "ful",
    "ous",
    "ing",
    "ive",
    "ed",
    "ly",
    "ion",
    "s",
  ]) {
    if (word.endsWith(suffix) && word.length - suffix.length >= 4) {
      return word.slice(0, -suffix.length);
    }
  }

  return word;
};

const findDerivativePairs = (words: readonly string[]) => {
  const pairs: Array<[string, string]> = [];

  for (let index = 0; index < words.length; index += 1) {
    const first = words[index];
    const firstRoot = getDerivativeRoot(first);

    for (let otherIndex = index + 1; otherIndex < words.length; otherIndex += 1) {
      const second = words[otherIndex];
      const secondRoot = getDerivativeRoot(second);
      const rootsMatch = firstRoot === secondRoot;
      const oneIsPrefix =
        firstRoot.length >= 4 &&
        secondRoot.length >= 4 &&
        (firstRoot.startsWith(secondRoot) || secondRoot.startsWith(firstRoot));

      if (rootsMatch || oneIsPrefix) {
        pairs.push([first, second]);
      }
    }
  }

  return pairs;
};

describe("themed word packs", () => {
  it.each([
    ["Winter", WinterWordLst],
    ["Valentine's Day", ValentinesWordLst],
    ["Summer", SummerWordLst],
    ["Halloween", HalloweenWordLst],
    ["Food & Drink", FoodAndDrinkWordLst],
    ["Around the World", AroundTheWorldWordLst],
    ["Science & Space", ScienceAndSpaceWordLst],
    ["Everyday Objects", EverydayObjectsWordLst],
  ])("does not contain derivative pairs in the %s pack", (_name, words) => {
    expect(findDerivativePairs(words)).toEqual([]);
  });
});
