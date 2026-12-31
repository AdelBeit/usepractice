import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { AddItemForm } from "./AddItemForm";
import { ErrorBoundary } from "./ErrorBoundary";
import { ItemList } from "./ItemList";
import type { PaidFilter, SortKey } from "./ItemList";
import { Providers } from "./providers";
import { useGuests } from "./queries";
import { useAppStore } from "./store";
import { Toasts } from "./Toasts";
import { useDebouncedValue } from "./useDebouncedValue";

// Downloaded the first time a receipt opens.
const GuestReceipt = lazy(() => import("./GuestReceipt"));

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
   const [receiptGuestId, setReceiptGuestId] = useState("");
   const [receiptOpen, setReceiptOpen] = useState(false);
   const guests = useGuests();
   const theme = useAppStore((state) => state.theme);
   const filterOpen = useAppStore((state) => state.filterOpen);
   const { hydrate, toggleTheme, toggleFilter } = useAppStore.getState();

   useEffect(() => {
      hydrate();
      searchRef.current?.focus();
   }, [hydrate]);

   return (
      <div className={`rounded-lg p-4 ${THEMES[theme]}`}>
         <div className="mx-auto flex w-full max-w-md flex-col gap-3">
            <div className="flex gap-2">
               <button
                  type="button"
                  className="rounded border px-2 py-1"
                  onClick={toggleTheme}
               >
                  {theme === "dark" ? "Light theme" : "Dark theme"}
               </button>
               <button
                  type="button"
                  className="rounded border px-2 py-1"
                  aria-expanded={filterOpen}
                  onClick={toggleFilter}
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
            <div className="flex flex-col gap-2 rounded-lg border border-current/20 p-4">
               <label htmlFor="receipt-guest" className="flex flex-col gap-1 text-sm">
                  Guest receipt
                  <select
                     id="receipt-guest"
                     className="rounded border px-2 py-1"
                     value={receiptGuestId}
                     onChange={(e) => {
                        setReceiptGuestId(e.target.value);
                        setReceiptOpen(false);
                     }}
                  >
                     <option value="">Pick a guest</option>
                     {guests.data?.map((guest) => (
                        <option key={guest.id} value={guest.id}>
                           {guest.name}
                        </option>
                     ))}
                  </select>
               </label>
               <button
                  type="button"
                  className="rounded border px-2 py-1 disabled:opacity-50"
                  disabled={receiptGuestId === ""}
                  onClick={() => setReceiptOpen((open) => !open)}
               >
                  {receiptOpen ? "Close receipt" : "Open receipt"}
               </button>
               {receiptOpen && receiptGuestId !== "" && (
                  <ErrorBoundary key={receiptGuestId} name="the receipt">
                     <Suspense fallback={<p>Loading receipt...</p>}>
                        <GuestReceipt guestId={receiptGuestId} />
                     </Suspense>
                  </ErrorBoundary>
               )}
            </div>
            <ErrorBoundary name="the form">
               <AddItemForm />
            </ErrorBoundary>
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
            <ErrorBoundary name="the items">
               <ItemList search={debouncedSearch} paidFilter={paidFilter} sort={sort} />
            </ErrorBoundary>
         </div>
         <Toasts />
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
