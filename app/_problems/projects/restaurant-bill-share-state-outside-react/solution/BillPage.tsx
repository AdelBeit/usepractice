import { useEffect, useRef, useState } from "react";
import type { ComponentType } from "react";
import { AddItemForm } from "./AddItemForm";
import { ItemList } from "./ItemList";
import type { PaidFilter, SortKey } from "./ItemList";
import type { Theme } from "./storage";
import type { Item } from "./types";
import { useDebouncedValue } from "./useDebouncedValue";

// Each theme also sets the error color, so "Unpaid" stays readable on its background.
const THEMES = {
   light: "bg-white text-neutral-900 [--error:#cf222e]",
   dark: "bg-neutral-950 text-neutral-100 [--error:#ff7b72]",
};

type Props = {
   theme: Theme;
   filterOpen: boolean;
   onToggleTheme: () => void;
   onToggleFilter: () => void;
   Card: ComponentType<{ item: Item }>;
   Toasts: ComponentType;
};

// The page without its shared state, so both versions can use it.
export function BillPage({ theme, filterOpen, onToggleTheme, onToggleFilter, Card, Toasts }: Props) {
   const [search, setSearch] = useState("");
   const [paidFilter, setPaidFilter] = useState<PaidFilter>("all");
   const [sort, setSort] = useState<SortKey>("default");
   const searchRef = useRef<HTMLInputElement>(null);
   const debouncedSearch = useDebouncedValue(search, 250);

   useEffect(() => {
      searchRef.current?.focus();
   }, []);

   return (
      <div className={`rounded-lg p-4 ${THEMES[theme]}`}>
         <div className="mx-auto flex w-full max-w-md flex-col gap-3">
            <div className="flex gap-2">
               <button
                  type="button"
                  className="rounded border px-2 py-1"
                  onClick={onToggleTheme}
               >
                  {theme === "dark" ? "Light theme" : "Dark theme"}
               </button>
               <button
                  type="button"
                  className="rounded border px-2 py-1"
                  aria-expanded={filterOpen}
                  onClick={onToggleFilter}
               >
                  {filterOpen ? "Hide filters" : "Show filters"}
               </button>
            </div>
            {filterOpen && (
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
            <ItemList Card={Card} search={debouncedSearch} paidFilter={paidFilter} sort={sort} />
         </div>
         <Toasts />
      </div>
   );
}
