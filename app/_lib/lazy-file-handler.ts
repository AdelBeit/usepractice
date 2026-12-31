import { delay, http, HttpResponse } from "msw";
import { LAZY_FILE_PATH, readLazyFile } from "./lazy-files";

// Long enough to see the loading state.
const DELAY_MS = 300;

export const lazyFileHandler = http.get<{ name: string }>(LAZY_FILE_PATH, async ({ params }) => {
  await delay(DELAY_MS);
  const text = readLazyFile(params.name);
  if (text === undefined) return new HttpResponse(null, { status: 404 });
  return new HttpResponse(text, { headers: { "Content-Type": "text/javascript" } });
});
