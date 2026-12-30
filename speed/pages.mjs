import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const LIVE = "https://practice.clutchup.dev";
const LIST = "/component-practice";
// One page for each way problem pages load: the main content of countdown shows later.
const SHARED = ["/component-practice/product-browser", "/component-practice/countdown"];
const MAX_PROBLEMS = 2;

export function pagesFor(files) {
  const changedLines = {};
  let list = false;
  let shared = false;
  for (const { name, lines } of files) {
    const problem = /^app\/_problems\/([^/]+)\/([^/]+)\//.exec(name);
    if (problem) {
      const page = `/${problem[1]}/${problem[2]}`;
      changedLines[page] = (changedLines[page] ?? 0) + lines;
    } else if (/^app\/[^/]+\/page\.tsx$/.test(name) || name === "app/_lib/PracticeIndex.tsx") list = true;
    else if (/^app\/[^/]+\/\[slug\]\//.test(name) || name === "app/_lib/ProblemPage.tsx") shared = true;
    else list = shared = true;
  }
  const problems = shared ? SHARED : Object.keys(changedLines).sort((a, b) => changedLines[b] - changedLines[a] || (a < b ? -1 : 1));
  return { list: list ? [LIST] : [], problems, shared };
}

// New problems are not on the live site yet, and deleted ones are not in the PR.
const isOnBothSites = async (page) => existsSync(`app/_problems${page}`) && (await fetch(LIVE + page)).ok;

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = readFileSync(0, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => ({ lines: Number(line.split("\t")[0]), name: line.split("\t")[1] }));
  const { list, problems, shared } = pagesFor(files);
  const tested = [];
  for (const page of problems) if (tested.length < MAX_PROBLEMS && (await isOnBothSites(page))) tested.push(page);
  const outputs = {
    pages: [...list, ...tested],
    skipped: problems.filter((page) => !tested.includes(page)),
    sets: ["desktop-empty-cache", "desktop-browser-cache", ...(shared ? ["phone"] : [])],
  };
  for (const [name, value] of Object.entries(outputs)) {
    console.log(name, value);
    appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${JSON.stringify(value)}\n`);
  }
}
