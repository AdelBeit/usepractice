import { useCallback, useEffect, useRef, useState } from "react";

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
   const [value, setValue] = useState(initialValue);
   const latest = useRef(value);
   const fallback = useRef(initialValue);

   const update = useCallback((next: T) => {
      latest.current = next;
      setValue(next);
   }, []);

   useEffect(() => {
      const read = () => {
         try {
            const stored = window.localStorage.getItem(key);
            update(stored === null ? fallback.current : JSON.parse(stored));
         } catch {
            update(fallback.current);
         }
      };
      const onStorage = (event: StorageEvent) => {
         if (event.key === key) read();
      };
      read();
      window.addEventListener("storage", onStorage);
      return () => window.removeEventListener("storage", onStorage);
   }, [key, update]);

   const set = useCallback(
      (next: T | ((prev: T) => T)) => {
         const resolved = typeof next === "function" ? (next as (prev: T) => T)(latest.current) : next;
         update(resolved);
         try {
            window.localStorage.setItem(key, JSON.stringify(resolved));
         } catch {
         }
      },
      [key, update],
   );

   return [value, set];
}
