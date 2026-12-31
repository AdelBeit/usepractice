import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { fetchPostsByUser } from "../_lib/mock-api";

const USERS = [
   { id: "u1", name: "Ada" },
   { id: "u2", name: "Alan" },
   { id: "u3", name: "Grace" },
   { id: "u4", name: "Linus" },
];

export function UserPosts() {
   const [userId, setUserId] = useState("");
   const { data, isError, isFetching, refetch } = useQuery({
      queryKey: ["posts", userId],
      queryFn: () => fetchPostsByUser(userId),
      enabled: userId !== "",
   });

   return (
      <div className="grid gap-3">
         <label className="grid gap-1">
            User
            <select value={userId} onChange={(event) => setUserId(event.target.value)}>
               <option value="">Choose a user</option>
               {USERS.map((user) => (
                  <option key={user.id} value={user.id}>
                     {user.name}
                  </option>
               ))}
            </select>
         </label>
         {userId === "" ? (
            <p>Pick a user to see their posts</p>
         ) : isError && !isFetching ? (
            <>
               <p>Could not load posts</p>
               <button type="button" onClick={() => refetch()}>
                  Retry
               </button>
            </>
         ) : !data ? (
            <p>Loading posts...</p>
         ) : (
            <>
               {isFetching && <p>Refreshing...</p>}
               <ul className="grid gap-2">
                  {data.map((post) => (
                     <li key={post.id}>
                        <h3>{post.title}</h3>
                        <p>{post.body}</p>
                     </li>
                  ))}
               </ul>
            </>
         )}
      </div>
   );
}
