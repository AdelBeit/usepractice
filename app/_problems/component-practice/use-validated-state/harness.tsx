"use client";

import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type ValidatedState<T> = { value: T; setValue: (next: T) => void; error: string | null; isValid: boolean };
type UseValidatedState = <T>(initial: T, validate: (value: T) => string | null) => ValidatedState<T>;

function Demo({ useValidatedState }: { useValidatedState: UseValidatedState }) {
   const name = useValidatedState("", (v) => (v.trim().length < 3 ? "At least 3 characters" : null));
   return (
      <form className="grid gap-3" onSubmit={(e) => e.preventDefault()}>
         <label>
            Name
            <input className="ml-2" value={name.value} onChange={(e) => name.setValue(e.target.value)} />
         </label>
         {name.error && <p role="alert">{name.error}</p>}
         <button type="submit" disabled={!name.isValid}>Save</button>
      </form>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo useValidatedState={exported<UseValidatedState>(userModule, "useValidatedState")} />
      </div>
   );
}
