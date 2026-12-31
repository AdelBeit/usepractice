import { useState } from "react";
import type { ReactNode } from "react";

export type TabbedNavigationConfig = { id: string; title: string; content: ReactNode }[];

export function TabbedNavigation({ tabbedNavigationConfig }: { tabbedNavigationConfig: TabbedNavigationConfig }) {
   const [activeId, setActiveId] = useState(tabbedNavigationConfig[0]?.id);

   const activeTab = tabbedNavigationConfig.find((tab) => tab.id === activeId);

   return (
      <div>
         <div role="tablist">
            {tabbedNavigationConfig.map((tab) => (
               <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={tab.id === activeId}
                  onClick={() => setActiveId(tab.id)}
               >
                  {tab.title}
               </button>
            ))}
         </div>
         <div role="tabpanel">{activeTab?.content}</div>
      </div>
   );
}
