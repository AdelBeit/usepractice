import type { ReactNode } from "react";

export type Column<Row> = {
   [K in keyof Row]-?: { key: K; header: string; render?: (value: Row[K], row: Row) => ReactNode };
}[keyof Row];

export type TableProps<Row> = {
   rows: Row[];
   columns: Column<Row>[];
   getRowKey: (row: Row) => string | number;
   onRowClick?: (row: Row) => void;
   emptyMessage?: string;
};

export function Table<Row>({ rows, columns, getRowKey, onRowClick, emptyMessage = "No rows" }: TableProps<Row>) {
   return (
      <table>
         <thead>
            <tr>
               {columns.map((column) => (
                  <th key={String(column.key)}>{column.header}</th>
               ))}
            </tr>
         </thead>
         <tbody>
            {rows.length === 0 ? (
               <tr>
                  <td colSpan={columns.length}>{emptyMessage}</td>
               </tr>
            ) : (
               rows.map((row) => (
                  <tr key={getRowKey(row)} onClick={() => onRowClick?.(row)}>
                     {columns.map((column) => (
                        <td key={String(column.key)}>{column.render ? column.render(row[column.key], row) : String(row[column.key])}</td>
                     ))}
                  </tr>
               ))
            )}
         </tbody>
      </table>
   );
}

type Person = { name: string; age: number; active: boolean };

function typeChecks(people: Person[]) {
   const columns: Column<Person>[] = [
      { key: "name", header: "Name" },
      { key: "age", header: "Age", render: (age) => age.toFixed(0) },
      { key: "active", header: "Active", render: (active, row) => (active ? row.name : "") },
   ];
   // @ts-expect-error name is a string
   const wrongRender: Column<Person> = { key: "name", header: "Name", render: (name) => name.toFixed(0) };
   // @ts-expect-error email is not a key of Person
   const wrongKey: Column<Person> = { key: "email", header: "Email" };
   Table({ rows: people, columns, getRowKey: (row) => row.name });
   // @ts-expect-error row is a Person
   Table({ rows: people, columns, getRowKey: (row) => row.id });
   void [wrongRender, wrongKey];
}
void typeChecks;
