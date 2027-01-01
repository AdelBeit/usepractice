import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { fetchVisitors } from "../_lib/mock-api";

const STALE_TIMES = [
   { label: "0", value: 0 },
   { label: "5 seconds", value: 5_000 },
   { label: "Infinity", value: Infinity },
];

const GC_TIMES = [
   { label: "0", value: 0 },
   { label: "10 seconds", value: 10_000 },
   { label: "5 minutes", value: 300_000 },
];

/*
   staleTime 0: showing the panel again shows the cached number at once, then "Updating…" while it refetches.
   staleTime 5 seconds or Infinity: showing it again inside the window (always, for Infinity) uses the cache and does not refetch.
   gcTime 0: an unused query is dropped immediately, so showing the panel again starts with "Loading…".
   gcTime 10 seconds or 5 minutes: hiding the panel keeps the data until that time passes.
*/
function Panel({ staleTime, gcTime }: { staleTime: number; gcTime: number }) {
   const { data, dataUpdatedAt, error, isPending, isFetching, refetch } = useQuery({
      queryKey: ["visitors"],
      queryFn: fetchVisitors,
      staleTime,
      gcTime,
   });

   return (
      <div>
         {isPending && <p>Loading…</p>}
         {data !== undefined && (
            <>
               <p>Visitors: {data}</p>
               <p>Last updated: {new Date(dataUpdatedAt).toLocaleTimeString()}</p>
               {isFetching && <p>Updating…</p>}
            </>
         )}
         {error && <p role="alert">{error.message}</p>}
         <button type="button" onClick={() => refetch()}>
            Refetch
         </button>
      </div>
   );
}

export function StaleTimeLab() {
   const [staleTime, setStaleTime] = useState(0);
   const [gcTime, setGcTime] = useState(0);
   const [visible, setVisible] = useState(true);

   return (
      <div className="grid gap-4">
         <label className="grid gap-1">
            staleTime
            <select value={String(staleTime)} onChange={(event) => setStaleTime(Number(event.target.value))}>
               {STALE_TIMES.map((option) => (
                  <option key={option.label} value={String(option.value)}>
                     {option.label}
                  </option>
               ))}
            </select>
         </label>
         <label className="grid gap-1">
            gcTime
            <select value={String(gcTime)} onChange={(event) => setGcTime(Number(event.target.value))}>
               {GC_TIMES.map((option) => (
                  <option key={option.label} value={String(option.value)}>
                     {option.label}
                  </option>
               ))}
            </select>
         </label>
         <button type="button" onClick={() => setVisible((current) => !current)}>
            {visible ? "Hide panel" : "Show panel"}
         </button>
         {visible && <Panel staleTime={staleTime} gcTime={gcTime} />}
      </div>
   );
}
