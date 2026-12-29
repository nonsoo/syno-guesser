import { cacheLife, cacheTag } from "next/cache";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "@/app/api/word-of-the-day/route";
import { getWordsOfTheDay } from "@/app/server-helpers/getWordsOfTheDay";
import winterWordLst from "@/utils/constants/word-packs/winterWordLst.json";

vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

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
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-26T12:00:00-05:00"));
    vi.stubEnv("WORD_API_KEY", "test-key");
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("returns today's word for each available pack", async () => {
    const response = await callApi(validHeaders);

    expect(response.status).toBe(200);
    expect(response.headers.get("x-correlation-id")).toBe("abc-123");
    expect(response.headers.get("cache-control")).toBe("no-store");

    const body = await response.json();
    expect(body.date).toBe("2026-12-26");
    expect(body.packs).toEqual({
      "random-list": { name: "Random List", word: expect.any(String) },
      "winter-2026": { name: "Winter 2026", word: winterWordLst[1] },
    });
  });

  it("uses the New York calendar day", async () => {
    vi.setSystemTime(new Date("2026-12-27T04:59:59Z"));

    const response = await callApi(validHeaders);

    expect((await response.json()).date).toBe("2026-12-26");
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
    vi.stubEnv("WORD_API_KEY", "");
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await callApi(validHeaders);

    expect(response.status).toBe(500);
    consoleError.mockRestore();
  });

  it("includes a pack through its end date and drops it afterwards", async () => {
    expect(await packsOn("2027-01-02")).toContain("winter-2026");
    expect(await packsOn("2027-01-03")).not.toContain("winter-2026");
  });

  it("caches the words for a day under the word-of-the-day tag", async () => {
    await getWordsOfTheDay("2026-12-26");

    expect(cacheLife).toHaveBeenCalledWith("days");
    expect(cacheTag).toHaveBeenCalledWith("word-of-the-day");
  });
});
