import { useCallback, useEffect, useRef, useState } from "react";

export type Page<T> = { items: T[]; nextCursor: number | null };
export type LoadMore<T> = {
   items: T[];
   isInitialLoading: boolean;
   isLoadingMore: boolean;
   hasMore: boolean;
   error: Error | null;
   loadMore: () => void;
   retry: () => void;
};

export function useInfiniteQuery<T>(fetchPage: (cursor: number | null) => Promise<Page<T>>): LoadMore<T> {
   const [items, setItems] = useState<T[]>([]);
   const [hasMore, setHasMore] = useState(true);
   const [isLoading, setIsLoading] = useState(true);
   const [error, setError] = useState<Error | null>(null);
   const fetchPageRef = useRef(fetchPage);
   const cursorRef = useRef<number | null>(null);
   const loadingRef = useRef(false);

   useEffect(() => {
      fetchPageRef.current = fetchPage;
   });

   const load = useCallback(async () => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      setIsLoading(true);
      setError(null);
      try {
         const page = await fetchPageRef.current(cursorRef.current);
         cursorRef.current = page.nextCursor;
         setItems((current) => [...current, ...page.items]);
         setHasMore(page.nextCursor !== null);
      } catch (e) {
         setError(e instanceof Error ? e : new Error(String(e)));
      } finally {
         loadingRef.current = false;
         setIsLoading(false);
      }
   }, []);

   useEffect(() => {
      void load();
   }, [load]);

   return {
      items,
      isInitialLoading: isLoading && items.length === 0,
      isLoadingMore: isLoading && items.length > 0,
      hasMore,
      error,
      loadMore: () => {
         if (hasMore) void load();
      },
      retry: () => void load(),
   };
}
