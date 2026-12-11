"use client";

import { Check, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { TOAST_DURATION_MS } from "./constants";

type Toast = { id: number; text: string; ok: boolean };

export function useToast() {
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  const show = useCallback((text: string, ok = true) => {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, text, ok }));
  }, []);

  const node = toast ? (
    <div
      key={toast.id}
      role="status"
      className="toast pointer-events-none fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded bg-(--foreground) px-4 py-2 text-sm text-(--background) shadow-lg"
    >
      {toast.ok ? <Check aria-hidden="true" className="size-4" /> : <X aria-hidden="true" className="size-4" />}
      {toast.text}
    </div>
  ) : null;

  return { show, node, ok: toast?.ok ?? false };
}
