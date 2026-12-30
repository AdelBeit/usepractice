import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

export type ToastOptions = { durationMs?: number };

type ToastData = { id: number; message: string; durationMs: number };
type ShowToast = (message: string, options?: ToastOptions) => void;

const MAX_VISIBLE = 3;

const ToastContext = createContext<ShowToast | null>(null);

function ToastItem({ toast, onDismiss }: { toast: ToastData; onDismiss: (id: number) => void }) {
   useEffect(() => {
      const timer = setTimeout(() => onDismiss(toast.id), toast.durationMs);
      return () => clearTimeout(timer);
   }, [toast.id, toast.durationMs, onDismiss]);

   return (
      <div>
         <span>{toast.message}</span>
         <button type="button" onClick={() => onDismiss(toast.id)}>
            Dismiss
         </button>
      </div>
   );
}

export function ToastProvider({ children }: { children: ReactNode }) {
   const [toasts, setToasts] = useState<ToastData[]>([]);
   const nextId = useRef(0);

   const showToast = useCallback<ShowToast>((message, { durationMs = 3000 } = {}) => {
      const id = nextId.current++;
      setToasts((current) => [...current, { id, message, durationMs }]);
   }, []);

   const dismiss = useCallback((id: number) => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
   }, []);

   return (
      <ToastContext.Provider value={showToast}>
         {children}
         {/* Only visible toasts are mounted, so a queued toast's timer starts when it is promoted. */}
         <div role="region" aria-label="Notifications" aria-live="polite">
            {toasts.slice(0, MAX_VISIBLE).map((toast) => (
               <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
            ))}
         </div>
      </ToastContext.Provider>
   );
}

export function useToast(): { toast: ShowToast } {
   const toast = useContext(ToastContext);
   if (!toast) throw new Error("useToast must be used inside ToastProvider");
   return { toast };
}
