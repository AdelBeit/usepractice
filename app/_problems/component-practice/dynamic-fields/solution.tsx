import { useRef, useState } from "react";
import type { FormEvent } from "react";

export type Invite = { email: string; role: "Viewer" | "Editor" };

type Row = Invite & { id: number };

const MAX_ROWS = 5;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(rows: Row[]) {
   const seen = new Set<string>();
   const errors: string[] = [];
   rows.forEach(({ email }, index) => {
      const key = email.trim().toLowerCase();
      if (!EMAIL_PATTERN.test(key)) errors.push(`Row ${index + 1}: enter a valid email`);
      else if (seen.has(key)) errors.push(`Row ${index + 1}: duplicate email`);
      seen.add(key);
   });
   return errors;
}

export function InviteForm({ onSubmit }: { onSubmit: (invites: Invite[]) => void }) {
   const nextId = useRef(1);
   const [rows, setRows] = useState<Row[]>([{ id: 0, email: "", role: "Viewer" }]);
   const [errors, setErrors] = useState<string[]>([]);
   const [sentCount, setSentCount] = useState<number | null>(null);

   function updateRow(id: number, patch: Partial<Invite>) {
      setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
   }

   function addRow() {
      setRows((prev) => [...prev, { id: nextId.current++, email: "", role: "Viewer" }]);
   }

   function removeRow(id: number) {
      setRows((prev) => prev.filter((row) => row.id !== id));
   }

   function handleSubmit(event: FormEvent) {
      event.preventDefault();
      const found = validate(rows);
      setErrors(found);
      if (found.length > 0) {
         setSentCount(null);
         return;
      }
      onSubmit(rows.map(({ email, role }) => ({ email: email.trim(), role })));
      setSentCount(rows.length);
   }

   return (
      <form aria-label="Invite teammates" noValidate onSubmit={handleSubmit} className="grid gap-4">
         {rows.map((row, index) => (
            <div key={row.id} className="flex flex-wrap items-end gap-2">
               <label className="grid gap-1">
                  Email {index + 1}
                  <input type="email" value={row.email} onChange={(event) => updateRow(row.id, { email: event.target.value })} />
               </label>
               <label className="grid gap-1">
                  Role {index + 1}
                  <select
                     value={row.role}
                     onChange={(event) => updateRow(row.id, { role: event.target.value === "Editor" ? "Editor" : "Viewer" })}
                  >
                     <option value="Viewer">Viewer</option>
                     <option value="Editor">Editor</option>
                  </select>
               </label>
               <button type="button" disabled={rows.length === 1} onClick={() => removeRow(row.id)}>
                  Remove {index + 1}
               </button>
            </div>
         ))}
         <div className="flex gap-2">
            <button type="button" disabled={rows.length >= MAX_ROWS} onClick={addRow}>
               Add another
            </button>
            <button type="submit">Send invites</button>
         </div>
         {errors.map((error) => (
            <p key={error} role="alert">
               {error}
            </p>
         ))}
         {sentCount !== null && <p>Sent {sentCount} {sentCount === 1 ? "invite" : "invites"}</p>}
      </form>
   );
}
