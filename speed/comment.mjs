import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const TITLES = {
  "desktop-empty-cache": "Desktop, empty browser cache",
  "desktop-browser-cache": "Desktop, with browser cache",
  phone: "Slow phone, empty browser cache",
};
const METRICS = {
  fcp: { title: "First content (FCP)", goal: 500 },
  lcp: { title: "Main content (LCP)", goal: 500 },
  tbt: { title: "Blocked (TBT)", goal: 200 },
  ttfb: { title: "Server (TTFB)" },
  cls: { title: "Layout shift (CLS)", goal: 0.1 },
};
const SLOWER_BY = 1.2;
const SLOWER_BY_MS = 100;
const MACHINE_DIFFERENCE = 0.15;

const middle = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const format = (metric, value) => (metric === "cls" ? String(value) : `${(value / 1000).toFixed(2)}`);
const unit = (metric) => (metric === "cls" ? "" : " s");

export function isSlower(metric, live, preview) {
  const [before, after] = [middle(live), middle(preview)];
  if (metric === "cls") return after > METRICS.cls.goal && after > before;
  return after >= before * SLOWER_BY && after - before >= SLOWER_BY_MS;
}

function cell(metric, live, preview) {
  const range = (values) => `${format(metric, Math.min(...values))} to ${format(metric, Math.max(...values))}`;
  const warning = isSlower(metric, live, preview) ? "⚠️ " : "";
  return `${warning}${format(metric, middle(live))} → **${format(metric, middle(preview))}**${unit(metric)}<br><sub>${range(live)} → ${range(preview)}</sub>`;
}

function table(set, results) {
  const metrics = Object.entries(METRICS);
  const goal = (metric, value) => (value === undefined ? "" : `<br><sub>goal: under ${format(metric, value)}${unit(metric)}</sub>`);
  const pages = Object.entries(results).filter(([, sites]) => sites.live && sites.preview);
  const machines = (site) => middle(pages.flatMap(([, sites]) => sites[site].machine));
  const [live, preview] = [machines("live"), machines("preview")];
  return [
    `### ${TITLES[set]}`,
    ...(Math.abs(live - preview) / live > MACHINE_DIFFERENCE ? ["⚠️ The test machine changed speed between the live and PR loads. Rerun this check before trusting this table."] : []),
    "",
    `| Page | ${metrics.map(([metric, { title, goal: value }]) => title + goal(metric, value)).join(" | ")} |`,
    `|---|${metrics.map(() => "---|").join("")}`,
    ...pages.map(([page, sites]) => `| ${page.slice(1)} | ${metrics.map(([metric]) => cell(metric, sites.live[metric], sites.preview[metric])).join(" | ")} |`),
    "",
  ].join("\n");
}

const names = (pages) => pages.map((page) => page.slice(1)).join(", ");

export function comment({ sets, expected, skipped, commit, date }) {
  return [
    "## Page speed: live site → this PR",
    "Middle of all loads, with the fastest and slowest below it. ⚠️ means at least 20% and 0.1 s slower than live.",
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
  const { COMMIT, SETS, SKIPPED } = process.env;
  writeFileSync("comment.md", comment({ sets, expected: JSON.parse(SETS), skipped: JSON.parse(SKIPPED), commit: COMMIT, date: new Date().toISOString() }));
}
