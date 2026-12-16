import { Suspense } from "react";

import DailyGame from "./components/DailyGame";
import GameLoadingFallback from "./components/GameLoadingFallback";

interface Props {
  searchParams?: Promise<{ theme?: string }>;
}

const RootPage = ({ searchParams }: Props = {}) => (
  <Suspense fallback={<GameLoadingFallback />}>
    <DailyGame searchParams={searchParams} />
  </Suspense>
);

export default RootPage;
