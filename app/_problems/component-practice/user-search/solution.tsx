import { useState } from "react";

export type User = { id: string; firstName: string; lastName: string };

export function UserSearch({ users }: { users: User[] }) {
   const [query, setQuery] = useState("");
   const text = query.toLowerCase();
   const matches = users.filter((user) => user.firstName.toLowerCase().includes(text) || user.lastName.toLowerCase().includes(text));

   return (
      <div className="grid gap-3">
         <input type="text" placeholder="Search users" value={query} onChange={(event) => setQuery(event.target.value)} />
         {matches.length === 0 ? (
            <p>No users found</p>
         ) : (
            <ul>
               {matches.map((user) => (
                  <li key={user.id}>
                     {user.firstName} {user.lastName}
                  </li>
               ))}
            </ul>
         )}
      </div>
   );
}
