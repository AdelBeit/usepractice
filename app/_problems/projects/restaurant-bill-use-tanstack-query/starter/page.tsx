import { useCallback, useEffect, useRef, useState } from "react";
import { ItemCard } from "./ItemCard";
import type { Item } from "./types";
import { refreshGuests } from "./useGuest";

type Status = "loading" | "error" | "success";

const REFRESH_EVERY_MS = 10_000;

async function fetchItems(signal: AbortSignal): Promise<Item[]> {
   const res = await fetch("/api/items?limit=60", { signal });
   if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.error ?? `Request failed (HTTP ${res.status})`);
   }
   return res.json();
}

export default function Page() {
   // TODO: your code goes here
   const [items, setItems] = useState<Item[]>([]);
   const [status, setStatus] = useState<Status>("loading");
   const [error, setError] = useState("");

   const currentRefresh = useRef<AbortController | null>(null);

   // Only the newest refresh counts. An older one could still show an item as unpaid after it was paid.
   const refresh = useCallback(() => {
      currentRefresh.current?.abort();
      const controller = new AbortController();
      currentRefresh.current = controller;

      refreshGuests(controller.signal);
      fetchItems(controller.signal).then(
         (freshItems) => {
            setItems(freshItems);
            setStatus("success");
         },
         (e) => {
            if (controller.signal.aborted) return;
            setError(e instanceof Error ? e.message : "Something went wrong");
            // A failed background refresh keeps the list on screen.
            setStatus((current) => (current === "success" ? current : "error"));
         },
      );
   }, []);

   useEffect(() => {
      refresh();
      const timer = setInterval(refresh, REFRESH_EVERY_MS);
      return () => {
         clearInterval(timer);
         currentRefresh.current?.abort();
      };
   }, [refresh]);

   async function markPaid(id: string) {
      const res = await fetch(`/api/items/${id}`, {
         method: "PATCH",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({ paid: true }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const updated: Item = await res.json();
      setItems((list) => list.map((item) => (item.id === id ? updated : item)));
      refresh();
   }

   return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-3">
         <button
            type="button"
            className="rounded border px-2 py-1"
            onClick={() => fetch("/api/dev/pay-random", { method: "POST" })}
         >
            Simulate payment elsewhere
         </button>
         {status === "loading" && <p>Loading...</p>}
         {status === "error" && <p role="alert">There was an error fetching items: {error}</p>}
         {status === "success" && items.map((item) => <ItemCard key={item.id} item={item} onMarkPaid={markPaid} />)}
      </div>
   );
}
