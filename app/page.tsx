import { cacheLife, cacheTag } from "next/cache";

import DailyGame from "./components/DailyGame";

const RootPage = async () => {
  "use cache";
  cacheLife("hours");
  cacheTag("word-of-the-day");

  return <DailyGame theme="random-list" />;
};

export default RootPage;
