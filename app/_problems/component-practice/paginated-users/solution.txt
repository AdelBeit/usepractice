import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { fetchUsersPage } from "../_lib/mock-api";

export function PaginatedUsers() {
   const [page, setPage] = useState(1);
   const { data, isPlaceholderData } = useQuery({
      queryKey: ["users", page],
      queryFn: () => fetchUsersPage(page),
      placeholderData: keepPreviousData,
   });

   if (!data) return <p>Loading...</p>;

   return (
      <div className="grid gap-3">
         {data.users.map((user) => (
            <div key={user.id}>
               <p>{user.name}</p>
               <p>{user.email}</p>
            </div>
         ))}
         <div className="flex items-center gap-3">
            <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>
               Previous
            </button>
            <span>
               {page} of {data.totalPages}
            </span>
            <button type="button" disabled={isPlaceholderData || page >= data.totalPages} onClick={() => setPage(page + 1)}>
               Next
            </button>
         </div>
      </div>
   );
}
