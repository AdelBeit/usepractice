import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { filesPanelCookie, HIDDEN_COOKIE, parseSlugSet } from "../../_lib/prefs";
import { getSet, PROBLEM_SETS } from "../../_lib/problem-set";
import { DoneProvider } from "../../_lib/ProblemList";
import { getProblemItems, getProblems } from "../../_lib/problems";
import { Workspace } from "../../_lib/Workspace";

const { dir, doneCookie } = PROBLEM_SETS["component-practice"];
const ROOT = path.join(process.cwd(), dir);

// Reads a cookie, so this route may block instead of showing a fallback.
export const instant = false;

export function generateStaticParams() {
  return getProblems("component-practice").map(({ slug }) => ({ slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const problem = getProblems("component-practice").find((candidate) => candidate.slug === slug);
  if (!problem) notFound();

  const cookieStore = await cookies();
  const solutionPath = path.join(ROOT, slug, "solution.txt");
  const solution = fs.existsSync(solutionPath) ? fs.readFileSync(solutionPath, "utf8") : undefined;
  const starter = fs.readFileSync(path.join(ROOT, slug, "starter.txt"), "utf8");
  const { default: Harness } = await import(`@/app/_problems/component-practice/${slug}/harness`);

  return (
    <DoneProvider cookie={doneCookie} initialDone={parseSlugSet(cookieStore.get(doneCookie)?.value)}>
      <Workspace
        set={getSet("component-practice")}
        title={problem.name}
        number={problem.number}
        tier={problem.tier}
        topics={problem.topics}
        prompt={problem.statement}
        solution={solution}
        slug={slug}
        editor={{ starter, Harness }}
        problems={getProblemItems("component-practice")}
        initialHidden={cookieStore.get(HIDDEN_COOKIE)?.value === "1"}
        initialPanel={parseSlugSet(cookieStore.get(filesPanelCookie("component-practice"))?.value)[slug] ? "files" : "readme"}
      />
    </DoneProvider>
  );
}
