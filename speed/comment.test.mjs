import { expect, test } from "vitest";
import { isSlower } from "./comment.mjs";

test("flags a metric only when it is 20% and 0.1 s slower", () => {
  expect(isSlower("lcp", [900, 1000, 1100], [1100, 1250, 1300])).toBe(true);
  expect(isSlower("lcp", [900, 1000, 1100], [1000, 1150, 1300])).toBe(false);
  expect(isSlower("tbt", [30, 40, 50], [70, 80, 90])).toBe(false);
});
