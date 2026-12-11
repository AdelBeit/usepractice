"use client";

import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { SAVED_CHECK_DURATION_MS } from "./constants";
import { useSavedCount } from "./useFiles";

export function SavedCheck() {
  const savedCount = useSavedCount();
  const [fadedCount, setFadedCount] = useState(0);

  useEffect(() => {
    if (savedCount === 0) return;
    const timer = setTimeout(() => setFadedCount(savedCount), SAVED_CHECK_DURATION_MS);
    return () => clearTimeout(timer);
  }, [savedCount]);

  const visible = savedCount !== 0 && savedCount !== fadedCount;

  return (
    <span role="status" className="flex w-4 shrink-0 items-center">
      <Check aria-hidden="true" className={`size-4 transition-opacity ${visible ? "opacity-100 duration-150" : "opacity-0 duration-700"}`} />
      <span className="sr-only">{visible ? "Saved in this browser" : ""}</span>
    </span>
  );
}
