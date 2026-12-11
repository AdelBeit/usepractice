import { useState } from "react";

export type Person = { name: string; role: string; age: number };

type Column = keyof Person;
type Sort = { column: Column; direction: "ascending" | "descending" } | null;

const COLUMNS: { column: Column; label: string }[] = [
   { column: "name", label: "Name" },
   { column: "role", label: "Role" },
   { column: "age", label: "Age" },
];

function compare(a: Person, b: Person, column: Column) {
   return column === "age" ? a.age - b.age : a[column].localeCompare(b[column]);
}

export function SortableTable({ rows }: { rows: Person[] }) {
   const [sort, setSort] = useState<Sort>(null);

   const sortedRows = sort
      ? [...rows].sort((a, b) => (sort.direction === "ascending" ? 1 : -1) * compare(a, b, sort.column))
      : rows;

   const toggleSort = (column: Column) =>
      setSort((current) => {
         if (current?.column !== column) return { column, direction: "ascending" };
         return current.direction === "ascending" ? { column, direction: "descending" } : null;
      });

   return (
      <table>
         <thead>
            <tr>
               {COLUMNS.map(({ column, label }) => (
                  <th key={column} aria-sort={sort?.column === column ? sort.direction : "none"}>
                     <button type="button" onClick={() => toggleSort(column)}>
                        {label}
                     </button>
                  </th>
               ))}
            </tr>
         </thead>
         <tbody>
            {sortedRows.map((row) => (
               <tr key={row.name}>
                  <td>{row.name}</td>
                  <td>{row.role}</td>
                  <td>{row.age}</td>
               </tr>
            ))}
         </tbody>
      </table>
   );
}
