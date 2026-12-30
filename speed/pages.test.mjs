import { expect, test } from "vitest";
import { pagesFor } from "./pages.mjs";

const change = (name, lines = 1) => ({ name, lines });

test("puts the problems with the most changed lines first", () => {
  const files = [change("app/_problems/drills/c/a.ts", 5), change("app/_problems/drills/b/a.ts", 5), change("app/_problems/drills/a/a.ts", 3), change("app/_problems/drills/a/b.ts", 9)];
  expect(pagesFor(files).problems).toEqual(["/drills/a", "/drills/b", "/drills/c"]);
});

test("tests the list only when its code or shared code changed", () => {
  expect(pagesFor([change("app/_lib/PracticeIndex.tsx")])).toEqual({ list: ["/component-practice"], problems: [], shared: false });
  expect(pagesFor([change("app/drills/[slug]/page.tsx")])).toMatchObject({ list: [], shared: true });
  expect(pagesFor([change("app/_lib/useTheme.ts")])).toMatchObject({ list: ["/component-practice"], shared: true });
});
