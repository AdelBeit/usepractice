"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { RESET_CONFIRM_TIMEOUT_MS } from "./constants";

// The first click asks for confirmation and the second, soon after, does it.
export function useConfirmClick(onConfirm: () => void) {
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), RESET_CONFIRM_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [confirming]);

  function click() {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    onConfirm();
  }

  return { confirming, click };
}

export function ResetButton({ onReset, disabled = false }: { onReset: () => void; disabled?: boolean }) {
  const { confirming, click } = useConfirmClick(onReset);

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={click}
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded border px-3 py-1 text-sm enabled:hover:border-current disabled:opacity-40 ${confirming ? "border-current bg-current/10" : "border-current/30"}`}
    >
      <RotateCcw aria-hidden="true" className="size-4" />
      {confirming ? "Confirm reset" : "Reset"}
    </button>
  );
}
