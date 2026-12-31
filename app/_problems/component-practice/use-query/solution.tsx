import { useEffect, useRef, useState } from "react";

export type FetchState<T> = {
   data: T | undefined;
   error: Error | null;
   status: "idle" | "loading" | "success" | "error";
   isFetching: boolean;
   refetch: () => void;
};

type Entry<T> = { key: string; data: T | undefined; error: Error | null; settled: boolean };

const cache = new Map<string, unknown>();

const fresh = <T,>(key: string): Entry<T> => ({ key, data: cache.get(key) as T | undefined, error: null, settled: false });

export function useQuery<T>(key: string, fetcher: () => Promise<T>, options: { enabled?: boolean } = {}): FetchState<T> {
   const { enabled = true } = options;
   const [entry, setEntry] = useState(() => fresh<T>(key));
   const [attempt, setAttempt] = useState(0);
   const latestFetcher = useRef(fetcher);

   if (entry.key !== key) setEntry(fresh<T>(key));

   useEffect(() => {
      latestFetcher.current = fetcher;
   });

   useEffect(() => {
      if (!enabled) return;
      let stale = false;
      latestFetcher.current().then(
         (data) => {
            cache.set(key, data);
            if (!stale) setEntry({ key, data, error: null, settled: true });
         },
         (error: Error) => {
            if (!stale) setEntry((current) => ({ ...current, error, settled: true }));
         },
      );
      return () => {
         stale = true;
      };
   }, [key, enabled, attempt]);

   const refetch = () => {
      setEntry((current) => ({ ...current, error: null, settled: false }));
      setAttempt((current) => current + 1);
   };

   const status = !enabled ? "idle" : entry.error ? "error" : entry.data !== undefined ? "success" : "loading";
   return { data: entry.data, error: entry.error, status, isFetching: enabled && !entry.settled, refetch };
}
