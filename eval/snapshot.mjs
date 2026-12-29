import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const { values: { canonical } } = parseArgs({ options: { canonical: { type: "boolean" } } });

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const problemsRoot = join(root, "app", "_problems");
const snapshot = {};

for (const set of readdirSync(problemsRoot, { withFileTypes: true }).filter((entry) => entry.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
  const setPath = join(problemsRoot, set.name);
  const problems = [];
  for (const entry of readdirSync(setPath, { withFileTypes: true })) {
    if (!entry.isDirectory() || !/^[a-z0-9-]+$/.test(entry.name)) continue;
    const readme = join(setPath, entry.name, "README.md");
    if (!existsSync(readme)) continue;
    const text = readFileSync(readme, "utf8");
    const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---\r?\n*/.exec(text);
    if (!frontmatter) throw new Error(`Missing frontmatter in ${readme}`);
    const fields = Object.fromEntries(frontmatter[1].split(/\r?\n/).map((line) => {
      const colon = line.indexOf(":");
      return colon < 0 ? ["", ""] : [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
    }));
    if (!fields.name || !fields.order || !Number.isFinite(Number(fields.order))) throw new Error(`Missing name or order in ${readme}`);
    const description = text.slice(frontmatter[0].length).replace(/^# .*?(\r?\n)*/, "");
    problems.push({ slug: entry.name, title: fields.name, order: Number(fields.order), description });
  }
  problems.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
  snapshot[set.name] = Object.fromEntries(problems.map(({ slug, title, description }, index) => [slug, { number: index + 1, title, description }]));
}

const output = join(root, "eval", canonical ? "canonical.json" : "current.json");
writeFileSync(output, `${JSON.stringify(snapshot, null, 2)}\n`, { flag: canonical ? "wx" : "w" });
console.log(`Saved ${Object.values(snapshot).reduce((count, set) => count + Object.keys(set).length, 0)} problems to ${output}`);
