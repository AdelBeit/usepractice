import { useState } from "react";

const MAX = 20;
const toCount = (text: string) => Math.min(Math.max(Math.floor(Number(text)) || 0, 0), MAX);

export function DynamicTable() {
   const [columns, setColumns] = useState("3");
   const [rows, setRows] = useState("3");

   return (
      <div className="grid gap-4">
         <label className="grid gap-1">
            Columns
            <input type="number" min={0} max={MAX} value={columns} onChange={(event) => setColumns(event.target.value)} />
         </label>
         <label className="grid gap-1">
            Rows
            <input type="number" min={0} max={MAX} value={rows} onChange={(event) => setRows(event.target.value)} />
         </label>
         <table>
            <tbody>
               {Array.from({ length: toCount(rows) }, (_, row) => (
                  <tr key={row}>
                     {Array.from({ length: toCount(columns) }, (_, column) => (
                        <td key={column} className="border border-current/30 px-3 py-1">
                           {row + 1},{column + 1}
                        </td>
                     ))}
                  </tr>
               ))}
            </tbody>
         </table>
      </div>
   );
}
