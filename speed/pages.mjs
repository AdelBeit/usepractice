import { appendFileSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const LIST = "/component-practice";
const HEAVY = ["/component-practice/product-browser", "/component-practice/image-uploader", "/component-practice/tooltip"];
const NORMAL = ["/component-practice/countdown", "/drills/contact-form"];
const MAX_PROBLEMS = 5;

export function pagesFor(files) {
  const problems = new Set();
  let list = false;
  let shared = false;
  for (const file of files) {
    const problem = /^app\/_problems\/([^/]+)\/([^/]+)\//.exec(file);
    if (problem) problems.add(`/${problem[1]}/${problem[2]}`);
    else if (/^app\/[^/]+\/page\.tsx$/.test(file) || file === "app/_lib/PracticeIndex.tsx") list = true;
    else if (/^app\/[^/]+\/\[slug\]\//.test(file) || file === "app/_lib/ProblemPage.tsx") shared = true;
    else list = shared = true;
  }
  const problemPages = shared ? [...HEAVY, ...NORMAL] : [...problems].sort().slice(0, MAX_PROBLEMS);
  return [...(list ? [LIST] : []), ...problemPages];
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = readFileSync(0, "utf8").split("\n").filter(Boolean);
  const pages = pagesFor(files);
  console.log(pages.join("\n"));
  appendFileSync(process.env.GITHUB_OUTPUT, `pages=${JSON.stringify(pages)}\n`);
}
