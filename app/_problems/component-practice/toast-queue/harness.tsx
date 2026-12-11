"use client";

import type { ComponentType, ReactNode } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type ToastOptions = { durationMs?: number };
type ToastProviderComponent = ComponentType<{ children: ReactNode }>;
type UseToast = () => { toast: (message: string, options?: ToastOptions) => void };

function Buttons({ useToast }: { useToast: UseToast }) {
   const { toast } = useToast();
   let count = 0;
   return (
      <div className="flex flex-wrap gap-2">
         <button type="button" onClick={() => toast("Saved!")}>Show toast</button>
         <button type="button" onClick={() => toast("Stays for 8 seconds", { durationMs: 8000 })}>Show long toast</button>
         <button
            type="button"
            onClick={() => {
               for (count = 1; count <= 5; count++) toast(`Toast number ${count}`);
            }}
         >
            Show 5 toasts
         </button>
      </div>
   );
}

function Demo({ ToastProvider, useToast }: { ToastProvider: ToastProviderComponent; useToast: UseToast }) {
   return (
      <div>
         <ToastProvider>
            <Buttons useToast={useToast} />
         </ToastProvider>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <Demo
         ToastProvider={exported<ToastProviderComponent>(userModule, "ToastProvider")}
         useToast={exported<UseToast>(userModule, "useToast")}
      />
   );
}
