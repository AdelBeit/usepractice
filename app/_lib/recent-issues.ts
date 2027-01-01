import { RECENT_ISSUE_MAX_LENGTH, RECENT_ISSUES_LIMIT } from "./constants";

// The last errors and warnings on this page, newest last, so feedback can include them.
const issues: string[] = [];

function describe(value: unknown) {
  if (value instanceof Error) return value.stack ?? String(value);
  // Objects can be huge, so only their type is kept.
  return typeof value === "object" && value !== null ? Object.prototype.toString.call(value) : String(value);
}

function record(kind: string, values: unknown[]) {
  issues.push(`${kind}: ${values.map(describe).join(" ")}`.slice(0, RECENT_ISSUE_MAX_LENGTH));
  if (issues.length > RECENT_ISSUES_LIMIT) issues.shift();
}

export const recentIssues = (): string[] => [...issues];

export function startRecordingIssues() {
  window.addEventListener("error", (event) => record("Uncaught error", [event.error ?? event.message]));
  window.addEventListener("unhandledrejection", (event) => record("Unhandled rejection", [event.reason]));
  for (const level of ["error", "warn"] as const) {
    const original = console[level];
    console[level] = (...values: unknown[]) => {
      record(`console.${level}`, values);
      original.apply(console, values);
    };
  }
}
