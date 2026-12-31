import { useAppStore } from "./store";

export function Toasts() {
   const toasts = useAppStore((state) => state.toasts);
   const dismissToast = useAppStore((state) => state.dismissToast);
   return (
      <div className="sticky bottom-4 mx-auto flex w-full max-w-md flex-col gap-2 pt-3">
         {toasts.map((toast) => (
            <div
               key={toast.id}
               role="status"
               className={`flex items-center justify-between gap-2 rounded-lg px-4 py-2 text-sm ${
                  toast.theme === "dark" ? "bg-neutral-100 text-neutral-900" : "bg-neutral-900 text-neutral-100"
               }`}
            >
               <span>{toast.message}</span>
               <button type="button" aria-label="Dismiss" onClick={() => dismissToast(toast.id)}>
                  ×
               </button>
            </div>
         ))}
      </div>
   );
}
