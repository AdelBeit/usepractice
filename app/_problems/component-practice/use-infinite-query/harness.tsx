"use client";

import { ApiControls } from "@/app/_lib/ApiControls";
import { fetchItemsPage } from "@/app/_lib/mock-api";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Page<T> = { items: T[]; nextCursor: number | null };
type LoadMore<T> = {
   items: T[];
   isInitialLoading: boolean;
   isLoadingMore: boolean;
   hasMore: boolean;
   error: Error | null;
   loadMore: () => void;
   retry: () => void;
};
type UseInfiniteQuery = <T>(fetchPage: (cursor: number | null) => Promise<Page<T>>) => LoadMore<T>;

function Demo({ useInfiniteQuery }: { useInfiniteQuery: UseInfiniteQuery }) {
   const { items, isInitialLoading, isLoadingMore, hasMore, error, loadMore, retry } = useInfiniteQuery((cursor) => fetchItemsPage(cursor));
   if (isInitialLoading) return <p>Loading...</p>;
   return (
      <div className="grid gap-3">
         <p>{items.length} items</p>
         <ul>{items.map((item) => <li key={item.id}>{item.title}</li>)}</ul>
         {error && (
            <p role="alert">
               {error.message} <button type="button" onClick={retry}>Retry</button>
            </p>
         )}
         {hasMore && <button type="button" onClick={loadMore} disabled={isLoadingMore}>{isLoadingMore ? "Loading more..." : "Load more"}</button>}
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <>
            <ApiControls />
            <Demo useInfiniteQuery={exported<UseInfiniteQuery>(userModule, "useInfiniteQuery")} />
         </>
      </div>
   );
}
