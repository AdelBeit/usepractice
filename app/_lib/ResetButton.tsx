"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { RESET_CONFIRM_TIMEOUT_MS } from "./constants";

export function ResetButton({ onReset }: { onReset: () => void }) {
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), RESET_CONFIRM_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [confirming]);

  return (
    <button
      type="button"
      aria-label={confirming ? "Confirm to discard your code" : undefined}
      onClick={() => {
        if (!confirming) {
          setConfirming(true);
          return;
        }
        setConfirming(false);
        onReset();
      }}
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded border px-3 py-1 text-sm hover:border-current ${confirming ? "border-current bg-current/10" : "border-current/30"}`}
    >
      <RotateCcw aria-hidden="true" className="size-4" />
      {confirming ? (
        <>
          <span className="xl:hidden">Confirm</span>
          <span className="max-xl:hidden">Confirm to discard your code</span>
        </>
      ) : (
        "Reset"
      )}
    </button>
  );
}
