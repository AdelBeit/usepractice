import path from "node:path";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { loadHarness } from "./load-harness";
import { filesPanelCookie, HIDDEN_COOKIE, parseSlugSet } from "./prefs";
import { getSet, previewPath, PROBLEM_SETS, SOLUTION_SOURCE } from "./problem-set";
import type { SetConfig, SetId } from "./problem-set";
import { DoneProvider } from "./ProblemList";
import { getProblemItems, getProblems } from "./problems";
import { readSolution, readStarter } from "./starter-files";
import { Workspace } from "./Workspace";

export async function ProblemPage({ set, slug }: { set: SetId; slug: string }) {
  const { dir, doneCookie, groups }: SetConfig = PROBLEM_SETS[set];
  const problem = getProblems(set).find((candidate) => candidate.slug === slug);
  if (!problem) notFound();

  const root = path.join(process.cwd(), dir);
  const cookieStore = await cookies();
  const solution = readSolution(path.join(root, slug), problem.entry);
  const starter = readStarter(path.join(root, slug), problem.entry);
  const Harness = await loadHarness(set, slug);

  return (
    <DoneProvider cookie={doneCookie} initialDone={parseSlugSet(cookieStore.get(doneCookie)?.value)}>
      <Workspace
        set={getSet(set)}
        title={problem.name}
        number={problem.number}
        tier={problem.tier && groups?.[problem.tier].title}
        topics={problem.topics}
        prompt={problem.statement}
        demoHref={problem.demo && solution ? previewPath(set, slug, SOLUTION_SOURCE) : undefined}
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
