import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { entryStarter } from "./files";
import { filesPanelCookie, HIDDEN_COOKIE, parseSlugSet } from "./prefs";
import { getSet, PROBLEM_SETS } from "./problem-set";
import type { SetId } from "./problem-set";
import { DoneProvider } from "./ProblemList";
import { getProblemItems, getProblems } from "./problems";
import { Workspace } from "./Workspace";

export async function ProblemPage({ set, slug }: { set: SetId; slug: string }) {
  const { dir, doneCookie } = PROBLEM_SETS[set];
  const problem = getProblems(set).find((candidate) => candidate.slug === slug);
  if (!problem) notFound();

  const root = path.join(process.cwd(), dir);
  const cookieStore = await cookies();
  const solutionPath = path.join(root, slug, "solution.txt");
  const solution = fs.existsSync(solutionPath) ? fs.readFileSync(solutionPath, "utf8") : undefined;
  const starter = entryStarter(fs.readFileSync(path.join(root, slug, "starter.txt"), "utf8"));
  const { default: Harness } = await import(`@/app/_problems/${set}/${slug}/harness`);

  return (
    <DoneProvider cookie={doneCookie} initialDone={parseSlugSet(cookieStore.get(doneCookie)?.value)}>
      <Workspace
        set={getSet(set)}
        title={problem.name}
        number={problem.number}
        tier={problem.tier}
        topics={problem.topics}
        prompt={problem.statement}
        solution={solution}
        slug={slug}
        editor={{ starter, Harness }}
        problems={getProblemItems(set)}
        initialHidden={cookieStore.get(HIDDEN_COOKIE)?.value === "1"}
        initialPanel={parseSlugSet(cookieStore.get(filesPanelCookie(set))?.value)[slug] ? "files" : "readme"}
      />
    </DoneProvider>
  );
}
