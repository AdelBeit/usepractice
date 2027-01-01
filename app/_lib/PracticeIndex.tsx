import { cookies } from "next/headers";
import { FeedbackFooter } from "./FeedbackFooter";
import { IndexThemeButton } from "./IndexThemeButton";
import { practiceFonts } from "./practice-fonts";
import { parseSlugSet } from "./prefs";
import { getSet, PROBLEM_SETS } from "./problem-set";
import type { SetId } from "./problem-set";
import { DoneCount, DoneProvider, ProblemList } from "./ProblemList";
import { getSections } from "./problems";
import { SetSelect } from "./SetSelect";
import { WarmUp } from "./WarmUp";

export async function PracticeIndex({ setId }: { setId: SetId }) {
   const set = getSet(setId);
   const { doneCookie } = PROBLEM_SETS[setId];
   const cookieStore = await cookies();
   const initialDone = parseSlugSet(cookieStore.get(doneCookie)?.value);
   const sections = getSections(setId);

   return (
      <div className={`practice-grain relative min-h-dvh bg-(--background) ${practiceFonts}`}>
         <WarmUp />
         <header className="mx-4 flex flex-wrap items-center justify-between gap-3 border-b border-current/15 pt-10 pb-4 sm:mx-8 lg:mx-12">
            <h1 className="practice-title text-2xl tracking-tight sm:text-3xl">
               <SetSelect value={setId} />
            </h1>
            <div className="ml-auto">
               <IndexThemeButton />
            </div>
         </header>
         <main className="w-full max-w-4xl px-4 pt-6 pb-10 sm:px-8 lg:px-12">
            <DoneProvider key={doneCookie} cookie={doneCookie} initialDone={initialDone}>
               {sections.map(({ group, items }) => (
                  <section key={group?.title ?? "all"} className="mb-10">
                     <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-sm text-current/75">
                        <div className="flex items-baseline gap-2">
                           {group ? <h2 className="practice-title text-sm font-medium">{group.title}</h2> : null}
                           <DoneCount items={items} />
                        </div>
                        {group ? (
                           <ul className="ml-auto flex flex-wrap justify-end gap-1.5">
                              {group.topics.map((topic) => (
                                 <li key={topic} className="rounded-full bg-(--foreground)/5 px-3 py-1 shadow-[inset_0_1px_3px_rgb(0_0_0/6%)]">{topic}</li>
                              ))}
                           </ul>
                        ) : null}
                     </div>
                     <ProblemList set={set} items={items} />
                  </section>
               ))}
            </DoneProvider>
         </main>
         <FeedbackFooter />
      </div>
   );
}
