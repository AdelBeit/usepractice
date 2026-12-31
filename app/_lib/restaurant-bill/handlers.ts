import { delay, http, HttpResponse } from "msw";
import { createItem, getGuest, listGuests, listItems, payRandom, setPaid } from "./db";
import type { NewItem } from "./types";

const NORMAL_DELAY_MS = 300;
const SLOW_DELAY_MS = 1500;
const FLAKY_FAIL_RATE = 0.5;
// Three tries always get through, so an answer that retries never fails by bad luck.
const MAX_FLAKY_FAILURES_IN_A_ROW = 2;

const flakyFailures = new Map<string, number>();

function failsThisTime(key: string) {
  const failures = flakyFailures.get(key) ?? 0;
  const fails = failures < MAX_FLAKY_FAILURES_IN_A_ROW && Math.random() < FLAKY_FAIL_RATE;
  flakyFailures.set(key, fails ? failures + 1 : 0);
  return fails;
}

// Every handler calls this first. `?d=` on any URL picks how the request behaves:
//   slow:  takes longer
//   flaky: about half of the requests fail
//   fail:  always fails
async function failure(request: Request) {
  const url = new URL(request.url);
  const behavior = url.searchParams.get("d");
  await delay(behavior === "slow" ? SLOW_DELAY_MS : NORMAL_DELAY_MS);
  if (behavior === "fail") return HttpResponse.json({ error: "Mock failure" }, { status: 500 });
  if (behavior === "flaky" && failsThisTime(`${request.method} ${url.pathname}`)) {
    return HttpResponse.json({ error: "Flaky failure, try again" }, { status: 503 });
  }
  return null;
}

export const handlers = [
  http.get("/api/items", async ({ request }) => {
    const failed = await failure(request);
    if (failed) return failed;
    const limit = Number(new URL(request.url).searchParams.get("limit")) || undefined;
    return HttpResponse.json(listItems(limit));
  }),

  http.post<never, NewItem>("/api/items", async ({ request }) => {
    const failed = await failure(request);
    if (failed) return failed;
    const result = createItem(await request.json());
    if (typeof result === "string") return HttpResponse.json({ error: result }, { status: 400 });
    return HttpResponse.json(result, { status: 201 });
  }),

  http.patch<{ id: string }, { paid: boolean }>("/api/items/:id", async ({ request, params }) => {
    const failed = await failure(request);
    if (failed) return failed;
    const { paid } = await request.json();
    if (typeof paid !== "boolean") return HttpResponse.json({ error: "Paid must be true or false" }, { status: 400 });
    const item = setPaid(params.id, paid);
    if (!item) return HttpResponse.json({ error: "Item not found" }, { status: 404 });
    return HttpResponse.json(item);
  }),

  http.get("/api/guests", async ({ request }) => {
    const failed = await failure(request);
    return failed ?? HttpResponse.json(listGuests());
  }),

  http.get<{ id: string }>("/api/guests/:id", async ({ request, params }) => {
    const failed = await failure(request);
    if (failed) return failed;
    const guest = getGuest(params.id);
    if (!guest) return HttpResponse.json({ error: "Guest not found" }, { status: 404 });
    return HttpResponse.json(guest);
  }),

  http.post("/api/dev/pay-random", () => HttpResponse.json(payRandom() ?? { error: "Nothing left to pay" })),
];
