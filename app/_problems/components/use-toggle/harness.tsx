"use client";

import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type UseToggle = <T>(options: T[]) => [T, () => void];

function Demo({ useToggle }: { useToggle: UseToggle }) {
   const [theme, toggleTheme] = useToggle(["light", "dark"]);
   const [status, toggleStatus] = useToggle(["idle", "loading", "success", "error"]);
   return (
      <div className="grid gap-3">
         <p>Theme: {theme}</p>
         <button type="button" onClick={toggleTheme}>Toggle theme</button>
         <p>Status: {status}</p>
         <button type="button" onClick={toggleStatus}>Next status</button>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo useToggle={exported<UseToggle>(userModule, "useToggle")} />
      </div>
   );
}
