import { createContext, useContext, useId, useState } from "react";
import type { ReactNode } from "react";

type TabsContextValue = { value: string; select: (value: string) => void; idBase: string };

const TabsContext = createContext<TabsContextValue | null>(null);

export function useTabs() {
   const context = useContext(TabsContext);
   if (!context) throw new Error("Tabs parts must be used inside Tabs");
   return context;
}

export function Tabs({ defaultValue, children }: { defaultValue: string; children: ReactNode }) {
   const [value, setValue] = useState(defaultValue);
   const idBase = useId();

   return <TabsContext.Provider value={{ value, select: setValue, idBase }}>{children}</TabsContext.Provider>;
}

export function TabList({ label, children }: { label: string; children: ReactNode }) {
   useTabs();

   return (
      <div role="tablist" aria-label={label}>
         {children}
      </div>
   );
}

export function Tab({ value, children }: { value: string; children: ReactNode }) {
   const tabs = useTabs();

   return (
      <button
         type="button"
         role="tab"
         id={`${tabs.idBase}-tab-${value}`}
         aria-selected={tabs.value === value}
         aria-controls={`${tabs.idBase}-panel-${value}`}
         onClick={() => tabs.select(value)}
      >
         {children}
      </button>
   );
}

export function TabPanel({ value, children }: { value: string; children: ReactNode }) {
   const tabs = useTabs();

   if (tabs.value !== value) return null;

   return (
      <div role="tabpanel" id={`${tabs.idBase}-panel-${value}`} aria-labelledby={`${tabs.idBase}-tab-${value}`}>
         {children}
      </div>
   );
}
