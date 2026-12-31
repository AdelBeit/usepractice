import { delay, http, HttpResponse } from "msw";
import { getGuest, listItems } from "./db";

const NORMAL_DELAY_MS = 300;
const SLOW_DELAY_MS = 1500;

// Every handler calls this first. `?d=` on any URL picks how the request behaves:
//   slow: takes longer
//   fail: always fails
async function failure(request: Request) {
  const behavior = new URL(request.url).searchParams.get("d");
  await delay(behavior === "slow" ? SLOW_DELAY_MS : NORMAL_DELAY_MS);
  if (behavior === "fail") return HttpResponse.json({ error: "Mock failure" }, { status: 500 });
  return null;
}

export const handlers = [
  http.get("/api/items", async ({ request }) => {
    const failed = await failure(request);
    if (failed) return failed;
    const limit = Number(new URL(request.url).searchParams.get("limit")) || undefined;
    return HttpResponse.json(listItems(limit));
  }),

  http.get<{ id: string }>("/api/guests/:id", async ({ request, params }) => {
    const failed = await failure(request);
    if (failed) return failed;
    const guest = getGuest(params.id);
    if (!guest) return HttpResponse.json({ error: "Guest not found" }, { status: 404 });
    return HttpResponse.json(guest);
  }),
];
