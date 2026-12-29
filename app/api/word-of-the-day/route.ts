import { getWordsOfTheDay } from "@/app/server-helpers/getWordsOfTheDay";
import { isValidApiKey } from "@/app/server-helpers/isValidApiKey";
import { GAME_TIME_ZONE } from "@/utils/helpers/dates";

export async function GET(request: Request): Promise<Response> {
  const apiKey = request.headers.get("x-api-key");
  const correlationId = request.headers.get("x-correlation-id");

  const respond = (body: object, status: number) => {
    const headers = new Headers({ "Cache-Control": "no-store" });
    if (correlationId) headers.set("x-correlation-id", correlationId);

    return Response.json(body, { status, headers });
  };

  const expectedApiKey = process.env.CLUELESS_API_KEY;

  if (!expectedApiKey) {
    console.error("CLUELESS_API_KEY is not set", { correlationId });
    return respond({ error: "Internal server error" }, 500);
  }

  if (!apiKey || !isValidApiKey(apiKey, expectedApiKey)) {
    return respond({ error: "Missing or invalid x-api-key header" }, 401);
  }

  if (!correlationId) {
    return respond({ error: "Missing x-correlation-id header" }, 400);
  }

  const date = Temporal.Now.plainDateISO(GAME_TIME_ZONE).toString();
  const packs = await getWordsOfTheDay(date);

  return respond({ date, packs }, 200);
}
