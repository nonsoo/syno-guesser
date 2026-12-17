import type { Metadata } from "next";

import { Suspense } from "react";

import GameLoadingFallback from "@/app/components/GameLoadingFallback";

import ArchivedGame from "./ArchivedGamed";

interface Props {
  params: Promise<{ date: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const title = "Clueless Words | Daily word game with Synonyms | Archive";
  return {
    title,
    openGraph: {
      title: title,
    },
    twitter: {
      title: title,
    },
    manifest: "/manifest.json",
  };
}

const RootPage = async (props: Props) => {
  return (
    <Suspense fallback={<GameLoadingFallback />}>
      <ArchivedGame
        params={props.params}
        searchParams={props.searchParams}
      />
    </Suspense>
  );
};

export default RootPage;
