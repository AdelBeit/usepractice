import { useEffect, useState } from "react";
import { ItemCard } from "./ItemCard";
import type { Item } from "./types";

export default function Page() {
   const [items, setItems] = useState<Item[]>([]);
   const [isLoading, setIsLoading] = useState(true);
   // TODO: your code goes here

   useEffect(() => {
      const controller = new AbortController();
      async function fetchItems() {
         try {
            const res = await fetch("/api/items?limit=60&d=fail", { signal: controller.signal });
            if (!res.ok) throw new Error("couldn't fetch items");
            const data: Item[] = await res.json();
            if (controller.signal.aborted) return;
            setItems(data);
            setIsLoading(false);
         } catch (e) {
            // Leaving the page cancels the request, which is not a failure.
            if (controller.signal.aborted) return;
            console.error(e);
            // TODO: your code goes here
            setIsLoading(false);
         }
      }
      fetchItems();
      return () => controller.abort();
   }, []);

   return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-3">
         {/* TODO: your code goes here */}
         {isLoading ? <p>Loading...</p> : items.map((item) => <ItemCard key={item.id} item={item} />)}
      </div>
   );
}
