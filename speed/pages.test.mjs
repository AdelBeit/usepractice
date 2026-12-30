import { expect, test } from "vitest";
import { pagesFor } from "./pages.mjs";

test("tests only the changed problems, up to five", () => {
  const files = ["a", "b", "c", "d", "e", "f"].map((slug) => `app/_problems/drills/${slug}/README.md`);
  expect(pagesFor(files.slice(0, 1))).toEqual(["/drills/a"]);
  expect(pagesFor(files)).toHaveLength(5);
});

test("tests the list only when its code or shared code changed", () => {
  expect(pagesFor(["app/_lib/PracticeIndex.tsx"])).toEqual(["/component-practice"]);
  expect(pagesFor(["app/drills/[slug]/page.tsx"])).not.toContain("/component-practice");
  expect(pagesFor(["app/_lib/useTheme.ts"])).toHaveLength(6);
});
