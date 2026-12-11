import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { IndexThemeButton } from "../_lib/IndexThemeButton";
import { parseSlugSet } from "../_lib/prefs";
import { getSet, HOME_SET, isSetId, listPath, PROBLEM_SETS } from "../_lib/problem-set";
import { DoneCount, DoneProvider, ProblemList } from "../_lib/ProblemList";
import { getSections } from "../_lib/problems";
import { SetSelect } from "../_lib/SetSelect";
import { WarmUp } from "../_lib/WarmUp";

// Reads a cookie, so this route may block instead of showing a fallback.
export const instant = false;

export default async function Page({ searchParams }: PageProps<"/component-practice">) {
   const { set: setParam } = await searchParams;
   if (!isSetId(setParam)) redirect(listPath(getSet(HOME_SET)));
   const set = getSet(setParam);
   const { doneCookie } = PROBLEM_SETS[setParam];
   const cookieStore = await cookies();
   const initialDone = parseSlugSet(cookieStore.get(doneCookie)?.value);
   const sections = getSections(setParam);

   return (
      <main className="mx-auto w-full max-w-2xl px-4 py-10">
         <WarmUp />
         <div className="flex flex-wrap items-center justify-between gap-3">
            <h1>
               <SetSelect value={setParam} />
            </h1>
            <div className="ml-auto">
               <IndexThemeButton />
            </div>
         </div>
         <DoneProvider key={doneCookie} cookie={doneCookie} initialDone={initialDone}>
            <DoneCount total={sections.reduce((count, { items }) => count + items.length, 0)} />
            {sections.map(({ title, items }) => (
               <section key={title ?? "all"} className="mb-10">
                  {title ? <h2 className="mb-3">{title}</h2> : null}
                  <ProblemList set={set} items={items} />
               </section>
            ))}
         </DoneProvider>
      </main>
   );
}
