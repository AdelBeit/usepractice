import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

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

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = readFileSync(0, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => ({ lines: Number(line.split("\t")[0]), name: line.split("\t")[1] }));
  const { list, problems, shared } = pagesFor(files);
  // A problem deleted in the PR has no page to test.
  const existing = problems.filter((page) => existsSync(`app/_problems${page}`));
  const outputs = {
    pages: [...list, ...existing.slice(0, MAX_PROBLEMS)],
    skipped: existing.slice(MAX_PROBLEMS),
    sets: ["desktop-empty-cache", "desktop-browser-cache", ...(shared ? ["phone"] : [])],
  };
  for (const [name, value] of Object.entries(outputs)) {
    console.log(name, value);
    appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${JSON.stringify(value)}\n`);
  }
}
