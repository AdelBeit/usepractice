"use client";

import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type UseLocalStorage = <T>(key: string, initialValue: T) => [T, (value: T | ((prev: T) => T)) => void];

function Demo({ useLocalStorage }: { useLocalStorage: UseLocalStorage }) {
   const [name, setName] = useLocalStorage("practice:name", "");
   const [count, setCount] = useLocalStorage("practice:count", 0);
   return (
      <div className="grid gap-4">
         <label className="grid gap-1">
            Name
            <input value={name} onChange={(event) => setName(event.target.value)} />
         </label>
         <p>Hello, {name || "stranger"}.</p>
         <div className="flex items-center gap-3">
            <button type="button" onClick={() => setCount((c) => c + 1)}>Add one</button>
            <button type="button" onClick={() => { setCount((c) => c + 1); setCount((c) => c + 1); setCount((c) => c + 1); }}>Add three</button>
            <span>Count: {count}</span>
         </div>
         <p className="text-sm opacity-60">Open this page in a second tab to see them sync.</p>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo useLocalStorage={exported<UseLocalStorage>(userModule, "useLocalStorage")} />
      </div>
   );
}
