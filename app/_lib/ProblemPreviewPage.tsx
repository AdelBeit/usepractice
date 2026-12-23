import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { solutionFileMap } from "./files";
import { loadHarness } from "./load-harness";
import { PROBLEM_SETS, problemKey } from "./problem-set";
import type { SetId } from "./problem-set";
import { getProblems } from "./problems";
import { ResultPreview } from "./ResultPreview";
import { readSolution, readStarter } from "./starter-files";

const findProblem = (set: SetId, slug: string) => getProblems(set).find((candidate) => candidate.slug === slug);

export function problemPreviewMetadata(set: SetId, slug: string): Metadata {
  const problem = findProblem(set, slug);
  return { title: problem ? `${problem.name} preview` : undefined, robots: { index: false, follow: false } };
}

export async function ProblemPreviewPage({ set, slug }: { set: SetId; slug: string }) {
  const problem = findProblem(set, slug);
  if (!problem) notFound();

  const root = path.join(process.cwd(), PROBLEM_SETS[set].dir);
  const starter = readStarter(path.join(root, slug), problem.entry);
  const solution = readSolution(path.join(root, slug), problem.entry);
  const Harness = await loadHarness(set, slug);

  return <ResultPreview problem={problemKey(set, slug)} name={problem.name} starter={starter} solution={solution && solutionFileMap(solution)} Harness={Harness} />;
}
