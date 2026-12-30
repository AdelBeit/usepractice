import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const TITLES = {
  "desktop-empty-cache": "Desktop, empty browser cache",
  "desktop-browser-cache": "Desktop, with browser cache",
  phone: "Slow phone, empty browser cache",
};
const METRICS = {
  typing: { title: "Typing works", goal: 1000 },
  fcp: { title: "First content (FCP)", goal: 500 },
  lcp: { title: "Main content (LCP)", goal: 500 },
  tbt: { title: "Blocked (TBT)", goal: 200 },
  ttfb: { title: "Server (TTFB)" },
  cls: { title: "Layout shift (CLS)", goal: 0.1 },
};

function middle(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
}
const format = (metric, value) => (metric === "cls" ? String(value) : `${(value / 1000).toFixed(2)}`);
const unit = (metric) => (metric === "cls" ? "" : " s");

function cell(metric, values) {
  if (!values) return "";
  const value = middle(values);
  const warning = value > METRICS[metric].goal ? "⚠️ " : "";
  return `${warning}**${format(metric, value)}**${unit(metric)}<br><sub>${format(metric, Math.min(...values))} to ${format(metric, Math.max(...values))}</sub>`;
}

export function table(set, results) {
  const metrics = Object.entries(METRICS).filter(([metric]) => Object.values(results).some((result) => result[metric]));
  const goal = (metric, value) => (value === undefined ? "" : `<br><sub>goal: under ${format(metric, value)}${unit(metric)}</sub>`);
  return [
    `### ${TITLES[set]}`,
    "",
    `| Page | ${metrics.map(([metric, { title, goal: value }]) => title + goal(metric, value)).join(" | ")} |`,
    `|---|${metrics.map(() => "---|").join("")}`,
    ...Object.entries(results).map(([page, result]) => `| ${page.slice(1)} | ${metrics.map(([metric]) => cell(metric, result[metric])).join(" | ")} |`),
    "",
  ].join("\n");
}

const names = (pages) => pages.map((page) => page.slice(1)).join(", ");

export function comment({ sets, expected, skipped, commit, date }) {
  return [
    "## Page speed",
    "Middle of all loads, with the fastest and slowest below it. ⚠️ means over the goal.",
    ...(skipped.length ? ["", `Changed but not tested: ${names(skipped)}.`] : []),
    "",
    ...expected.map((set) => (sets[set] ? table(set, sets[set]) : `### ${TITLES[set]}\nThis run failed. See the check's log.\n`)),
    `<!-- speed-data ${JSON.stringify({ commit, date, sets })} -->`,
    "",
  ].join("\n");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const outputs = JSON.parse(process.env.RESULTS);
  const sets = Object.fromEntries(Object.keys(TITLES).flatMap((set) => (outputs[set] ? [[set, JSON.parse(outputs[set])]] : [])));
  for (const [set, results] of Object.entries(sets)) {
    for (const [page, times] of Object.entries(JSON.parse(outputs[`typing-${set}`] || "{}"))) results[page].typing = times;
  }
  const { COMMIT, SETS, SKIPPED } = process.env;
  writeFileSync("comment.md", comment({ sets, expected: JSON.parse(SETS), skipped: JSON.parse(SKIPPED), commit: COMMIT, date: new Date().toISOString() }));
}
