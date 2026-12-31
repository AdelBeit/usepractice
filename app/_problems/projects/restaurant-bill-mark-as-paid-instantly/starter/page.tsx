import { useEffect, useRef, useState } from "react";
import { AddItemForm } from "./AddItemForm";
import { ItemList } from "./ItemList";
import type { PaidFilter, SortKey } from "./ItemList";
import { Providers } from "./providers";
import { useDebouncedValue } from "./useDebouncedValue";

function Bills() {
   const [search, setSearch] = useState("");
   const [paidFilter, setPaidFilter] = useState<PaidFilter>("all");
   const [sort, setSort] = useState<SortKey>("default");
   const searchRef = useRef<HTMLInputElement>(null);
   const debouncedSearch = useDebouncedValue(search, 250);

   useEffect(() => {
      searchRef.current?.focus();
   }, []);

   return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-3">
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
         <div className="flex gap-2">
            <select
               aria-label="Filter by status"
               className="flex-1 rounded border px-2 py-1"
               value={paidFilter}
               onChange={(e) => setPaidFilter(e.target.value as PaidFilter)}
            >
               <option value="all">All</option>
               <option value="paid">Paid</option>
               <option value="unpaid">Unpaid</option>
            </select>
            <select
               aria-label="Sort items"
               className="flex-1 rounded border px-2 py-1"
               value={sort}
               onChange={(e) => setSort(e.target.value as SortKey)}
            >
               <option value="default">Default order</option>
               <option value="price-asc">Price, low to high</option>
               <option value="price-desc">Price, high to low</option>
               <option value="name">Name</option>
            </select>
         </div>
         <ItemList search={debouncedSearch} paidFilter={paidFilter} sort={sort} />
      </div>
   );
}

export default function Page() {
   return (
      <Providers>
         <Bills />
      </Providers>
   );
}
