import { useEffect, useState } from "react";
import { ItemCard } from "./ItemCard";
import type { Item } from "./types";

type Status = "loading" | "error" | "success";

export default function Page() {
   const [items, setItems] = useState<Item[]>([]);
   const [status, setStatus] = useState<Status>("loading");
   const [error, setError] = useState("");

   useEffect(() => {
      const controller = new AbortController();
      async function fetchItems() {
         try {
            const res = await fetch("/api/items?limit=60", { signal: controller.signal });
            if (!res.ok) {
               const body = await res.json().catch(() => null);
               throw new Error(body?.error ?? `Request failed (HTTP ${res.status})`);
            }
            const data: Item[] = await res.json();
            if (controller.signal.aborted) return;
            setItems(data);
            setStatus("success");
         } catch (e) {
            // Leaving the page cancels the request, which is not a failure.
            if (controller.signal.aborted) return;
            setError(e instanceof Error ? e.message : "Something went wrong");
            setStatus("error");
         }
      }
      fetchItems();
      return () => controller.abort();
   }, []);
   // TODO: your code goes here

   return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-3">
         {status === "loading" && <p>Loading...</p>}
         {status === "error" && <p role="alert">There was an error fetching items: {error}</p>}
         {status === "success" && items.map((item) => <ItemCard key={item.id} item={item} />)}
      </div>
   );
}
