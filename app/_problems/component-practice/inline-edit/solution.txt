import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

export function InlineEdit({ value, onSave }: { value: string; onSave: (next: string) => void }) {
   const [editing, setEditing] = useState(false);
   const [draft, setDraft] = useState(value);
   const [empty, setEmpty] = useState(false);
   const input = useRef<HTMLInputElement>(null);
   const editButton = useRef<HTMLButtonElement>(null);
   const wasEditing = useRef(false);

   useEffect(() => {
      if (editing) {
         input.current?.focus();
         input.current?.select();
      } else if (wasEditing.current) {
         editButton.current?.focus();
      }
      wasEditing.current = editing;
   }, [editing]);

   function startEditing() {
      setDraft(value);
      setEmpty(false);
      setEditing(true);
   }

   function save(event: FormEvent) {
      event.preventDefault();
      const next = draft.trim();
      if (!next) {
         setEmpty(true);
         return;
      }
      if (next !== value) onSave(next);
      setEditing(false);
   }

   if (!editing) {
      return (
         <div className="flex gap-2">
            <span>{value}</span>
            <button ref={editButton} type="button" onClick={startEditing}>
               Edit
            </button>
         </div>
      );
   }

   return (
      <form onSubmit={save} className="grid gap-2">
         <label className="grid gap-1">
            Title
            <input
               ref={input}
               value={draft}
               onChange={(event) => {
                  setDraft(event.target.value);
                  setEmpty(false);
               }}
               onKeyDown={(event) => {
                  if (event.key === "Escape") setEditing(false);
               }}
            />
         </label>
         {empty && <p role="alert">Title can&apos;t be empty</p>}
         <div className="flex gap-2">
            <button type="submit">Save</button>
            <button type="button" onClick={() => setEditing(false)}>
               Cancel
            </button>
         </div>
      </form>
   );
}
