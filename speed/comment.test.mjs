import { expect, test } from "vitest";
import { table } from "./comment.mjs";

test("shows the middle and range, and flags only what is over its goal", () => {
  const steady = { tbt: [10, 20, 30], ttfb: [60, 60, 60], cls: [0, 0, 0] };
  const result = table("phone", { "/drills/a": { fcp: [900, 400, 450], lcp: [400, 600, 800], ...steady } });
  expect(result).toContain("| **0.45** s<br><sub>0.40 to 0.90</sub> | ⚠️ **0.60** s<br><sub>0.40 to 0.80</sub> |");
});
