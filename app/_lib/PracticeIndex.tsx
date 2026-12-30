import { Space_Grotesk, Space_Mono } from "next/font/google";
import { cookies } from "next/headers";
import { IndexThemeButton } from "./IndexThemeButton";
import { parseSlugSet } from "./prefs";
import { getSet, PROBLEM_SETS } from "./problem-set";
import type { SetId } from "./problem-set";
import { DoneCount, DoneProvider, ProblemList } from "./ProblemList";
import { getSections } from "./problems";
import { SetSelect } from "./SetSelect";
import { WarmUp } from "./WarmUp";

const titleFont = Space_Grotesk({ subsets: ["latin"], variable: "--font-home-title" });
const numberFont = Space_Mono({ subsets: ["latin"], weight: "400", variable: "--font-home-number" });

export async function PracticeIndex({ setId }: { setId: SetId }) {
   const set = getSet(setId);
   const { doneCookie } = PROBLEM_SETS[setId];
   const cookieStore = await cookies();
   const initialDone = parseSlugSet(cookieStore.get(doneCookie)?.value);
   const sections = getSections(setId);

   return (
      <div className={`problem-index ${titleFont.variable} ${numberFont.variable}`}>
         <WarmUp />
         <header className="mx-4 flex flex-wrap items-center justify-between gap-3 border-b border-current/15 pt-10 pb-4 sm:mx-8 lg:mx-12">
            <h1 className="problem-index-title text-2xl tracking-tight sm:text-3xl">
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
                           {group ? <h2 className="problem-index-title text-sm font-medium">{group.title}</h2> : null}
                           <DoneCount items={items} />
                        </div>
                        {group ? (
                           <ul className="ml-auto flex flex-wrap justify-end gap-1.5">
                              {group.topics.map((topic) => (
                                 <li key={topic} className="rounded-full bg-(--foreground)/5 px-3 py-1 shadow-[inset_0_1px_3px_rgb(0_0_0/12%)]">{topic}</li>
                              ))}
                           </ul>
                        ) : null}
                     </div>
                     <ProblemList set={set} items={items} />
                  </section>
               ))}
            </DoneProvider>
         </main>
      </div>
   );
}
