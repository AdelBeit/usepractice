import { delay, http, HttpResponse } from "msw";
import { listItems } from "./db";

const NORMAL_DELAY_MS = 300;
const SLOW_DELAY_MS = 1500;

// `?d=slow` on any URL makes the response take longer.
const respondIn = (params: URLSearchParams) => delay(params.get("d") === "slow" ? SLOW_DELAY_MS : NORMAL_DELAY_MS);

export const handlers = [
  http.get("/api/items", async ({ request }) => {
    const params = new URL(request.url).searchParams;
    await respondIn(params);
    return HttpResponse.json(listItems(Number(params.get("limit")) || undefined));
  }),
];
