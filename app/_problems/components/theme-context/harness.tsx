"use client";

import type { ComponentType, ReactNode } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Theme = "light" | "dark" | "system";
type ThemeProviderComponent = ComponentType<{ children: ReactNode }>;
type UseTheme = () => { theme: Theme; resolvedTheme: "light" | "dark"; setTheme: (theme: Theme) => void };

function Controls({ useTheme }: { useTheme: UseTheme }) {
   const { theme, resolvedTheme, setTheme } = useTheme();
   return (
      <div className="theme-box grid gap-3 rounded border border-current/30 p-4">
         <p>Choice: {theme}</p>
         <p>Applied: {resolvedTheme}</p>
         <div className="flex gap-2">
            {(["light", "dark", "system"] as const).map((option) => (
               <button key={option} type="button" aria-pressed={theme === option} onClick={() => setTheme(option)}>
                  {option}
               </button>
            ))}
         </div>
      </div>
   );
}

function Demo({ ThemeProvider, useTheme }: { ThemeProvider: ThemeProviderComponent; useTheme: UseTheme }) {
   return (
      <div>
         <ThemeProvider>
            <style>{`html[data-theme="dark"] .theme-box { background: #111827; color: #f9fafb; } html[data-theme="light"] .theme-box { background: #fef9c3; color: #1c1917; }`}</style>
            <Controls useTheme={useTheme} />
         </ThemeProvider>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <Demo
         ThemeProvider={exported<ThemeProviderComponent>(userModule, "ThemeProvider")}
         useTheme={exported<UseTheme>(userModule, "useTheme")}
      />
   );
}
