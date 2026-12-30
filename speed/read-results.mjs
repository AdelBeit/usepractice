// Turns Lighthouse's reports into one line of numbers. Nothing else from the reports leaves this job.
import { appendFileSync, readdirSync, readFileSync } from "node:fs";

const FOLDER = ".lighthouseci";
const { PREVIEW_URL, SPEED_SET } = process.env;
const results = {};

for (const file of readdirSync(FOLDER).filter((name) => /^lhr-.*\.json$/.test(name)).sort()) {
  const { requestedUrl, audits, environment } = JSON.parse(readFileSync(`${FOLDER}/${file}`, "utf8"));
  const site = requestedUrl.startsWith(PREVIEW_URL) ? "preview" : "live";
  const page = new URL(requestedUrl).pathname;
  const result = ((results[page] ??= {})[site] ??= { fcp: [], lcp: [], tbt: [], cls: [], ttfb: [], machine: [] });
  const add = (name, value) => result[name].push(name === "cls" ? Number(value.toFixed(3)) : Math.round(value));
  add("fcp", audits["first-contentful-paint"].numericValue);
  add("lcp", audits["largest-contentful-paint"].numericValue);
  add("tbt", audits["total-blocking-time"].numericValue);
  add("cls", audits["cumulative-layout-shift"].numericValue);
  add("ttfb", audits.metrics.details.items[0].timeToFirstByte);
  add("machine", environment.benchmarkIndex);
}

const line = JSON.stringify(results);
console.log(line);
appendFileSync(process.env.GITHUB_OUTPUT, `${SPEED_SET}=${line}\n`);
