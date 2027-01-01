import { useQueries } from "@tanstack/react-query";
import { fetchUser } from "../_lib/mock-api";

export function Users({ ids }: { ids: string[] }) {
   const { users, isPending, isError } = useQueries({
      queries: ids.map((id) => ({ queryKey: ["user", id], queryFn: () => fetchUser(id) })),
      combine: (results) => ({
         users: results.flatMap((result) => (result.data ? [result.data] : [])),
         isPending: results.some((result) => result.isPending),
         isError: results.some((result) => result.isError),
      }),
   });

   if (isError) return <p role="alert">Could not load users.</p>;
   if (isPending) return <p>Loading...</p>;

   return (
      <ul>
         {users.map((user) => (
            <li key={user.id}>
               {user.name} ({user.email})
            </li>
         ))}
      </ul>
   );
}
