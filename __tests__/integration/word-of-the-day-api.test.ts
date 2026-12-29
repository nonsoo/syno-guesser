import { cacheLife, cacheTag } from "next/cache";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "@/app/api/word-of-the-day/route";
import { getWordsOfTheDay } from "@/app/server-helpers/getWordsOfTheDay";
import winterWordLst from "@/utils/constants/word-packs/winterWordLst.json";
import fetchData from "@/utils/helpers/fetchData";

vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

vi.mock("@/utils/helpers/fetchData", () => ({ default: vi.fn() }));

// Answers the dictionary and trigger word requests for whichever word is asked.
const fakeFetch = async (url: string) => {
  if (url.includes("datamuse")) return [{ word: "trigger", score: 1 }];

  const id = new URL(url).pathname.split("/").pop();
  return [{ meta: { id, syns: [["synonym"]] } }];
};

const callApi = (headers: Record<string, string>) =>
  GET(new Request("http://localhost/api/word-of-the-day", { headers }));

const validHeaders = {
  "x-api-key": "test-key",
  "x-correlation-id": "abc-123",
};

const packsOn = async (date: string) =>
  Object.keys(await getWordsOfTheDay(date));

describe("GET /api/word-of-the-day", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-26T12:00:00-05:00"));
    vi.stubEnv("CLUELESS_API_KEY", "test-key");
    vi.mocked(fetchData).mockImplementation(fakeFetch);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns today's word for each available pack", async () => {
    const response = await callApi(validHeaders);

    expect(response.status).toBe(200);
    expect(response.headers.get("x-correlation-id")).toBe("abc-123");
    expect(response.headers.get("cache-control")).toBe("no-store");

    const body = await response.json();
    expect(body.date).toBe("2026-12-26");
    expect(body.packs).toEqual({
      "random-list": { name: "Random List", data: expect.any(Object) },
      "winter-2026": {
        name: "Winter 2026",
        data: {
          wordOfDay: winterWordLst[1],
          synonyms: ["synonym"],
          trgWords: ["trigger"],
          offsetDate: 1,
        },
      },
    });
  });

  it.each([
    ["a second before", "2026-12-27T04:59:59Z", "2026-12-26"],
    ["at", "2026-12-27T05:00:00Z", "2026-12-27"],
  ])("uses the New York day %s midnight", async (_, instant, date) => {
    vi.setSystemTime(new Date(instant));

    const response = await callApi(validHeaders);

    expect((await response.json()).date).toBe(date);
  });

  it.each([
    ["is missing", {}],
    ["is wrong", { "x-api-key": "wrong" }],
  ])("returns 401 when the API key %s", async (_, keyHeader) => {
    const response = await callApi({
      "x-correlation-id": "abc-123",
      ...keyHeader,
    });

    expect(response.status).toBe(401);
    expect(response.headers.get("x-correlation-id")).toBe("abc-123");
    expect(await response.json()).not.toHaveProperty("packs");
  });

  it("returns 400 when the correlation id is missing", async () => {
    const response = await callApi({ "x-api-key": "test-key" });

    expect(response.status).toBe(400);
  });

  it("returns 500 when no API key is configured", async () => {
    vi.stubEnv("CLUELESS_API_KEY", "");
    vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await callApi(validHeaders);

    expect(response.status).toBe(500);
  });

  it("includes a pack from its start date", async () => {
    expect(await packsOn("2026-12-24")).not.toContain("winter-2026");
    expect(await packsOn("2026-12-25")).toContain("winter-2026");
  });

  it("includes a pack through its end date and drops it afterwards", async () => {
    expect(await packsOn("2027-01-02")).toContain("winter-2026");
    expect(await packsOn("2027-01-03")).not.toContain("winter-2026");
  });

  it("returns at most ten synonyms and trigger words", async () => {
    const words = Array.from({ length: 11 }, (_, i) => `word-${i}`);
    vi.mocked(fetchData).mockImplementation(async (url) => {
      if (url.includes("datamuse")) return words.map((word) => ({ word }));

      const id = new URL(url).pathname.split("/").pop();
      return [{ meta: { id, syns: [words] } }];
    });

    const packs = await getWordsOfTheDay("2026-12-26");

    expect(packs["random-list"]?.data.synonyms).toEqual(words.slice(0, 10));
    expect(packs["random-list"]?.data.trgWords).toEqual(words.slice(0, 10));
  });

  it("caches complete results for a day", async () => {
    await getWordsOfTheDay("2026-12-26");

    expect(cacheLife).toHaveBeenCalledExactlyOnceWith("days");
    expect(cacheTag).toHaveBeenCalledWith("cluesless-api-word-of-the-day");
  });

  it("caches a word without synonyms for a day", async () => {
    vi.mocked(fetchData).mockImplementation(async (url) =>
      url.includes("datamuse") ? fakeFetch(url) : [],
    );

    await getWordsOfTheDay("2026-12-26");

    expect(cacheLife).toHaveBeenCalledExactlyOnceWith("days");
  });

  it("returns empty word lists, cached for a day, when the word APIs fail", async () => {
    vi.mocked(fetchData).mockRejectedValue(new Error("unavailable"));

    const packs = await getWordsOfTheDay("2026-12-26");

    expect(packs["winter-2026"]?.data).toEqual({
      wordOfDay: winterWordLst[1],
      synonyms: [],
      trgWords: [],
      offsetDate: 1,
    });
    expect(cacheLife).toHaveBeenCalledExactlyOnceWith("days");
  });
});
