import { expect, it, vi } from "vitest";
import { RECENT_ISSUE_MAX_LENGTH, RECENT_ISSUES_LIMIT } from "./constants";
import { recentIssues, startRecordingIssues } from "./recent-issues";

it("keeps the last errors and warnings, and still logs them", () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  startRecordingIssues();

  for (let index = 0; index < RECENT_ISSUES_LIMIT; index++) console.warn("old", index);
  console.error("x".repeat(RECENT_ISSUE_MAX_LENGTH * 2));
  window.dispatchEvent(new ErrorEvent("error", { message: "boom" }));

  const issues = recentIssues();
  expect(issues).toHaveLength(RECENT_ISSUES_LIMIT);
  expect(issues[0]).toBe("console.warn: old 2");
  expect(issues.at(-2)).toHaveLength(RECENT_ISSUE_MAX_LENGTH);
  expect(issues.at(-1)).toBe("Uncaught error: boom");
  expect(warn).toHaveBeenCalledTimes(RECENT_ISSUES_LIMIT);
  expect(error).toHaveBeenCalledOnce();
});
