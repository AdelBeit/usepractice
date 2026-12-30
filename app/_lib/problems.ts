import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import { validateFileName } from "./files";
import { getSet, PROBLEM_SETS, problemPath, SET_IDS } from "./problem-set";
import type { ProblemGroup, ProblemItem, SetConfig, SetId } from "./problem-set";

export type Problem = ProblemItem & { tier?: string; entry?: string; demo: boolean; topics: string[]; statement: string };
export type Section = { group?: ProblemGroup; items: ProblemItem[] };

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n*/;

function parseReadme(slug: string, text: string, groups: SetConfig["groups"]) {
  const invalid = `${slug}/README.md needs frontmatter with name, tier, topics and order`;
  const match = FRONTMATTER.exec(text);
  if (!match) throw new Error(invalid);

  const fields: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const colon = line.indexOf(":");
    if (colon > 0) fields[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  if (!fields.name) throw new Error(invalid);

  const order = Number(fields.order);
  if (!Number.isFinite(order)) throw new Error(`${slug}/README.md: order must be a number`);
  if (fields.entry) {
    const error = validateFileName(fields.entry, []);
    if (error) throw new Error(`${slug}/README.md: entry ${error}`);
  }
  if (groups && !Object.hasOwn(groups, fields.tier)) throw new Error(`${slug}/README.md: tier must be ${Object.keys(groups).join(", ")}`);

  return {
    slug,
    name: fields.name,
    tier: groups ? fields.tier : undefined,
    entry: fields.entry || undefined,
    demo: fields.demo === "true",
    order,
    topics: (fields.topics ?? "").split(",").map((topic) => topic.trim()).filter(Boolean),
    statement: text.slice(match[0].length).replace(/^# .*(\r?\n)*/, ""),
  };
}

export const getProblems = cache((id: SetId): Problem[] => {
  const { dir, groups }: SetConfig = PROBLEM_SETS[id];
  const root = path.join(process.cwd(), dir);

  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^[a-z0-9-]+$/.test(entry.name))
    .flatMap((entry) => {
      const readme = path.join(root, entry.name, "README.md");
      return fs.existsSync(readme) ? [parseReadme(entry.name, fs.readFileSync(readme, "utf8"), groups)] : [];
    })
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug))
    .map((problem, index) => ({
      slug: problem.slug,
      name: problem.name,
      tier: problem.tier,
      entry: problem.entry,
      demo: problem.demo,
      topics: problem.topics,
      statement: problem.statement,
      number: index + 1,
      tags: problem.topics.join(", "),
    }));
});

const toItem = ({ slug, name, number, tags }: Problem): ProblemItem => ({ slug, name, number, tags });

export const getProblemItems = (id: SetId) => getProblems(id).map(toItem);

export function getSections(id: SetId): Section[] {
  const { groups }: SetConfig = PROBLEM_SETS[id];
  const problems = getProblems(id);
  if (!groups) return [{ items: problems.map(toItem) }];
  return Object.entries(groups).map(([tier, group]) => ({ group, items: problems.filter((problem) => problem.tier === tier).map(toItem) }));
}

// Pages at the site root have no shared prefix, so the early theme script needs each problem's path.
export function getThemeScope() {
  const prefixes: string[] = [];
  const paths: string[] = [];
  for (const id of SET_IDS) {
    const set = getSet(id);
    if (set.segments.length > 0) {
      prefixes.push(`/${set.segments.join("/")}`);
    } else {
      for (const item of getProblems(id)) paths.push(problemPath(set, item), `${problemPath(set, item)}/`);
    }
  }
  return { prefixes, paths };
}
