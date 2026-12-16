import { Suspense } from "react";

import GameLoadingFallback from "@/app/components/GameLoadingFallback";
import PackGame from "@/app/pack/[theme]/PackGame";

interface Props {
  params: Promise<{ theme: string }>;
}

const PackPage = ({ params }: Props) => (
  <Suspense fallback={<GameLoadingFallback />}>
    <PackGame params={params} />
  </Suspense>
);

export default PackPage;
