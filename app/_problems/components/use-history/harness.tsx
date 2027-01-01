"use client";

import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type UseHistoryResult<T> = {
   state: T;
   set: (next: T | ((prev: T) => T)) => void;
   undo: () => void;
   redo: () => void;
   canUndo: boolean;
   canRedo: boolean;
   reset: () => void;
};
type UseHistory = <T>(initial: T, limit?: number) => UseHistoryResult<T>;

function Demo({ useHistory }: { useHistory: UseHistory }) {
   const { state, set, undo, redo, canUndo, canRedo, reset } = useHistory("");
   return (
      <div className="grid gap-3">
         <label className="grid gap-1">
            Draft
            <textarea value={state} onChange={(event) => set(event.target.value)} rows={4} />
         </label>
         <div className="flex gap-2">
            <button type="button" onClick={undo} disabled={!canUndo}>Undo</button>
            <button type="button" onClick={redo} disabled={!canRedo}>Redo</button>
            <button type="button" onClick={reset}>Reset</button>
         </div>
         <p className="text-sm opacity-60">canUndo: {String(canUndo)}, canRedo: {String(canRedo)}</p>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo useHistory={exported<UseHistory>(userModule, "useHistory")} />
      </div>
   );
}
