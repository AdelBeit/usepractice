import { useEffect, useRef, useState } from "react";
import { AddItemForm } from "./AddItemForm";
import { ItemList } from "./ItemList";
import type { PaidFilter, SortKey } from "./ItemList";
import { Providers } from "./providers";
import { AppStateProvider, useAppState } from "./state";
import { Toasts } from "./Toasts";
import { useDebouncedValue } from "./useDebouncedValue";

// Each theme also sets the error color, so "Unpaid" stays readable on its background.
const THEMES = {
   light: "bg-white text-neutral-900 [--error:#cf222e]",
   dark: "bg-neutral-950 text-neutral-100 [--error:#ff7b72]",
};

function Bills() {
   const [search, setSearch] = useState("");
   const [paidFilter, setPaidFilter] = useState<PaidFilter>("all");
   const [sort, setSort] = useState<SortKey>("default");
   const searchRef = useRef<HTMLInputElement>(null);
   const debouncedSearch = useDebouncedValue(search, 250);
   const { state, dispatch } = useAppState();

   useEffect(() => {
      searchRef.current?.focus();
   }, []);

   return (
      <div className={`rounded-lg p-4 ${THEMES[state.theme]}`}>
         <div className="mx-auto flex w-full max-w-md flex-col gap-3">
            <div className="flex gap-2">
               <button
                  type="button"
                  className="rounded border px-2 py-1"
                  onClick={() => dispatch({ type: "setTheme", theme: state.theme === "dark" ? "light" : "dark" })}
               >
                  {state.theme === "dark" ? "Light theme" : "Dark theme"}
               </button>
               <button
                  type="button"
                  className="rounded border px-2 py-1"
                  aria-expanded={state.filterOpen}
                  onClick={() => dispatch({ type: "toggleFilter" })}
               >
                  {state.filterOpen ? "Hide filters" : "Show filters"}
               </button>
            </div>
            {state.filterOpen && (
               <div className="flex flex-col gap-1 rounded-lg border border-current/20 p-4">
                  <label htmlFor="paid-filter" className="flex flex-col gap-1 text-sm">
                     Status
                     <select
                        id="paid-filter"
                        className="rounded border px-2 py-1"
                        value={paidFilter}
                        onChange={(e) => setPaidFilter(e.target.value as PaidFilter)}
                     >
                        <option value="all">All</option>
                        <option value="paid">Paid</option>
                        <option value="unpaid">Unpaid</option>
                     </select>
                  </label>
               </div>
            )}
            <button
               type="button"
               className="rounded border px-2 py-1"
               onClick={() => fetch("/api/dev/pay-random", { method: "POST" })}
            >
               Simulate payment elsewhere
            </button>
            <AddItemForm />
            <input
               ref={searchRef}
               placeholder="search items"
               className="w-full rounded border px-2 py-1"
               value={search}
               onChange={(e) => setSearch(e.target.value)}
            />
            <select
               aria-label="Sort items"
               className="rounded border px-2 py-1"
               value={sort}
               onChange={(e) => setSort(e.target.value as SortKey)}
            >
               <option value="default">Default order</option>
               <option value="price-asc">Price, low to high</option>
               <option value="price-desc">Price, high to low</option>
               <option value="name">Name</option>
            </select>
            <ItemList search={debouncedSearch} paidFilter={paidFilter} sort={sort} />
         </div>
         <Toasts />
      </div>
   );
}

export default function Page() {
   return (
      <Providers>
         <AppStateProvider>
            <Bills />
         </AppStateProvider>
      </Providers>
   );
}
