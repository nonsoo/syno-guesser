import { redirect } from "next/navigation";

import type { ReactElement } from "react";
import { Suspense } from "react";

import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ArchivedGame from "@/app/archive/[date]/ArchivedGamed";
import ArchivePage from "@/app/archive/[date]/page";
import DailyGame from "@/app/components/DailyGame";
import PackGame from "@/app/pack/[theme]/PackGame";
import PackPage from "@/app/pack/[theme]/page";
import RandomListWords from "@/utils/constants/word-packs/shufflewordLst.json";
import WinterWords from "@/utils/constants/word-packs/winterWordLst.json";

const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));

// Only the edges are faked: the framework, toasts and the dictionary APIs.
vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
  useRouter: () => ({ replace, push: vi.fn() }),
}));

vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

vi.mock("@/utils/helpers/fetchData", () => ({
  default: async (url: string) => {
    if (url.includes("datamuse")) return [];

    const word = decodeURIComponent(new URL(url).pathname.split("/").pop()!);
    return [{ meta: { id: word, syns: [["alpha", "bravo", "charlie"]] } }];
  },
}));

// Testing Library cannot render async server components, so resolve them first.
const resolveRoute = async (element: ReactElement): Promise<ReactElement> => {
  const { type, props } = element as ReactElement<{ children: ReactElement }>;

  if (type === Suspense) return resolveRoute(props.children);

  if (type === ArchivedGame || type === PackGame || type === DailyGame) {
    const serverComponent = type as (p: unknown) => Promise<ReactElement>;
    return resolveRoute(await serverComponent(props));
  }

  return element;
};

const openArchive = async (date: string, pack?: string | string[]) =>
  resolveRoute(
    await ArchivePage({
      params: Promise.resolve({ date }),
      searchParams: Promise.resolve({ pack }),
    }),
  );

const openPack = (theme: string) =>
  resolveRoute(PackPage({ params: Promise.resolve({ theme }) }));

const setNewYorkTime = (dateTime: string) =>
  vi.setSystemTime(new Date(`${dateTime}-05:00`));

const guess = (word: string) => {
  fireEvent.change(screen.getByRole("textbox"), { target: { value: word } });
  fireEvent.submit(screen.getByTestId("formSubmit"));
};

beforeEach(() => {
  vi.useFakeTimers();
  setNewYorkTime("2027-01-10T12:00:00");
  vi.clearAllMocks();
  localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("Visiting an archived game", () => {
  it.each([
    ["the first ever day", "2022-07-19", undefined, RandomListWords[0]],
    ["the Winter pack's first day", "2026-12-25", "winter-2026", WinterWords[0]],
    ["the Winter pack's last day", "2027-01-02", "winter-2026", WinterWords[8]],
  ])("plays the word for %s", async (_, date, pack, word) => {
    render(await openArchive(date, pack));

    guess(word);

    expect(screen.getByTestId("winState")).toBeVisible();
  });

  it("allows yesterday's game", async () => {
    render(await openArchive("2027-01-09"));

    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  it.each([
    ["text that is not a date", "invalid-date", undefined],
    ["a date that does not exist", "2024-02-30", undefined],
    ["a date in another format", "20240615", undefined],
    ["the day before the first game", "2022-07-18", undefined],
    ["today", "2027-01-10", undefined],
    ["a future date", "2027-01-11", undefined],
    ["the day before the Winter pack", "2026-12-24", "winter-2026"],
    ["the day after the Winter pack", "2027-01-03", "winter-2026"],
  ])("sends the player home for %s", async (_, date, pack) => {
    await expect(openArchive(date, pack)).rejects.toThrow("NEXT_REDIRECT");

    expect(redirect).toHaveBeenCalledWith("/");
  });

  it("treats today as the New York day, even late at night", async () => {
    setNewYorkTime("2027-01-10T23:30:00");

    await expect(openArchive("2027-01-10")).rejects.toThrow("NEXT_REDIRECT");
  });

  it.each([
    ["an unknown pack", "unknown-pack"],
    ["more than one pack", ["winter-2026", "random-list"]],
  ])("explains and returns home for %s", async (_, pack) => {
    render(await openArchive("2026-12-25", pack));

    expect(toast.error).toHaveBeenCalledWith("That word pack isn't available.");
    expect(replace).toHaveBeenCalledWith("/");
  });

  it("starts a clean board when switching word pack", async () => {
    const view = render(await openArchive("2026-12-25", "winter-2026"));
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "half typed" },
    });

    view.rerender(await openArchive("2026-12-25"));

    expect(screen.getByRole("textbox")).toHaveValue("");
  });
});

describe("Visiting a word pack", () => {
  it("sends the player home before the pack starts", async () => {
    setNewYorkTime("2026-12-24T23:59:59");

    await expect(openPack("winter-2026")).rejects.toThrow("NEXT_REDIRECT");

    expect(redirect).toHaveBeenCalledWith("/");
  });

  it.each([
    ["first", "2026-12-25T00:00:00", WinterWords[0]],
    ["last", "2027-01-02T23:59:59", WinterWords[8]],
  ])("plays today's word on the %s day", async (_, now, word) => {
    setNewYorkTime(now);
    render(await openPack("winter-2026"));

    guess(word);

    expect(screen.getByTestId("winState")).toBeVisible();
  });

  it("shows the archive picker once the pack has ended", async () => {
    setNewYorkTime("2027-01-03T00:00:00");

    render(await openPack("winter-2026"));

    expect(
      screen.getByRole("heading", { name: "Winter 2026 has ended" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("explains and returns home for an unknown pack", async () => {
    render(await openPack("unknown-pack"));

    expect(toast.error).toHaveBeenCalledWith("That word pack isn't available.");
    expect(replace).toHaveBeenCalledWith("/");
  });
});
