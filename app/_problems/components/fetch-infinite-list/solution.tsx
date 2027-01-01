import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchItemsPage } from "../_lib/mock-api";

export function ItemList() {
   const { data, error, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage } = useInfiniteQuery({
      queryKey: ["items"],
      queryFn: ({ pageParam }) => fetchItemsPage(pageParam),
      initialPageParam: null as number | null,
      getNextPageParam: (lastPage) => lastPage.nextCursor,
   });

   if (isPending) return <p>Loading items...</p>;

   return (
      <div className="grid gap-4">
         <ul className="grid gap-2">
            {data?.pages
               .flatMap((page) => page.items)
               .map((item) => (
                  <li key={item.id}>
                     <h3>{item.title}</h3>
                     <p>{item.description}</p>
                  </li>
               ))}
         </ul>
         {isError && <p role="alert">{error.message}</p>}
         {hasNextPage ? (
            <button type="button" disabled={isFetchingNextPage} onClick={() => fetchNextPage()}>
               {isFetchingNextPage ? "Loading more..." : "Load more"}
            </button>
         ) : (
            data && <p>No more items to load</p>
         )}
      </div>
   );
}
