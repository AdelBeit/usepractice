import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PROBLEM_SETS, problemKey } from "../../../_lib/problem-set";
import { getProblems } from "../../../_lib/problems";
import { ResultPreview } from "../../../_lib/ResultPreview";

const ROOT = path.join(process.cwd(), PROBLEM_SETS["component-practice"].dir);

const findProblem = (slug: string) => getProblems("component-practice").find((candidate) => candidate.slug === slug);

export function generateStaticParams() {
  return getProblems("component-practice").map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const problem = findProblem((await params).slug);
  return { title: problem ? `${problem.name} preview` : undefined, robots: { index: false, follow: false } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const problem = findProblem(slug);
  if (!problem) notFound();

  const starter = fs.readFileSync(path.join(ROOT, slug, "starter.txt"), "utf8");
  const solutionPath = path.join(ROOT, slug, "solution.txt");
  const solution = fs.existsSync(solutionPath) ? fs.readFileSync(solutionPath, "utf8") : undefined;
  const { default: Harness } = await import(`@/app/_problems/component-practice/${slug}/harness`);

  return <ResultPreview problem={problemKey("component-practice", slug)} name={problem.name} starter={starter} solution={solution} Harness={Harness} />;
}
