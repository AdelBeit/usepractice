import { useState } from "react";

export type User = { id: string; name: string; age: number; job: string };

const FIELDS = ["name", "age", "job"] as const;
type Field = (typeof FIELDS)[number];

export function UsersTable({ users }: { users: User[] }) {
   const [sort, setSort] = useState<{ field: Field; descending: boolean }>({ field: "age", descending: false });

   const sorted = [...users].sort((a, b) => {
      const order = sort.field === "age" ? a.age - b.age : a[sort.field].localeCompare(b[sort.field]);
      return sort.descending ? -order : order;
   });

   return (
      <div className="grid gap-3">
         <select value={sort.field} onChange={(event) => setSort({ field: event.target.value as Field, descending: true })}>
            {FIELDS.map((field) => (
               <option key={field} value={field}>
                  Sort by {field}
               </option>
            ))}
         </select>
         <table>
            <tbody>
               {sorted.map((user) => (
                  <tr key={user.id}>
                     <td>{user.name}</td>
                     <td>{user.age}</td>
                     <td>{user.job}</td>
                  </tr>
               ))}
            </tbody>
         </table>
      </div>
   );
}
