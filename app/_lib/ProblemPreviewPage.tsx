import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { entryStarter } from "./files";
import { PROBLEM_SETS, problemKey } from "./problem-set";
import type { SetId } from "./problem-set";
import { getProblems } from "./problems";
import { ResultPreview } from "./ResultPreview";

const findProblem = (set: SetId, slug: string) => getProblems(set).find((candidate) => candidate.slug === slug);

export function problemPreviewMetadata(set: SetId, slug: string): Metadata {
  const problem = findProblem(set, slug);
  return { title: problem ? `${problem.name} preview` : undefined, robots: { index: false, follow: false } };
}

export async function ProblemPreviewPage({ set, slug }: { set: SetId; slug: string }) {
  const problem = findProblem(set, slug);
  if (!problem) notFound();

  const root = path.join(process.cwd(), PROBLEM_SETS[set].dir);
  const starter = entryStarter(fs.readFileSync(path.join(root, slug, "starter.txt"), "utf8"));
  const solutionPath = path.join(root, slug, "solution.txt");
  const solution = fs.existsSync(solutionPath) ? fs.readFileSync(solutionPath, "utf8") : undefined;
  const { default: Harness } = await import(`@/app/_problems/${set}/${slug}/harness`);

  return <ResultPreview problem={problemKey(set, slug)} name={problem.name} starter={starter} solution={solution} Harness={Harness} />;
}
