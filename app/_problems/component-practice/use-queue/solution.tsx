import { useRef, useState } from "react";

export function useQueue<T>(initial: T[] = []) {
   const [items, setItems] = useState(initial);
   // Mirrors items so two take() calls in one event handler see the latest queue.
   const latest = useRef(items);

   const update = (next: T[]) => {
      latest.current = next;
      setItems(next);
   };
   const add = (...added: T[]) => update([...latest.current, ...added]);
   const take = (): T | undefined => {
      const first = latest.current[0];
      update(latest.current.slice(1));
      return first;
   };
   const clear = () => update([]);

   const first: T | undefined = items[0];
   return { items, size: items.length, first, add, take, clear };
}
