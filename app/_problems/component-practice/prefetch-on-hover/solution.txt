import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { fetchUser } from "../_lib/mock-api";

const IDS = ["u1", "u2", "u3", "u4", "u5"];

const userOptions = (id: string) =>
   queryOptions({ queryKey: ["user", id], queryFn: () => fetchUser(id), staleTime: 30_000 });

function UserDetails({ id }: { id: string }) {
   const { data, isPending, isError, error } = useQuery(userOptions(id));

   if (isPending) return <p>Loading…</p>;
   if (isError) return <p role="alert">{error.message}</p>;
   return (
      <div>
         <p>{data.name}</p>
         <p>{data.email}</p>
      </div>
   );
}

export function UserHoverList() {
   const queryClient = useQueryClient();
   const [selected, setSelected] = useState<string | null>(null);

   function prefetch(id: string) {
      void queryClient.prefetchQuery(userOptions(id));
   }

   return (
      <div className="grid gap-3">
         <div className="flex gap-2">
            {IDS.map((id) => (
               <button
                  key={id}
                  type="button"
                  onClick={() => setSelected(id)}
                  onMouseEnter={() => prefetch(id)}
                  onFocus={() => prefetch(id)}
               >
                  User {id.slice(1)}
               </button>
            ))}
         </div>
         {selected ? <UserDetails id={selected} /> : <p>Pick a user</p>}
      </div>
   );
}
