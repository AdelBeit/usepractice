import { useEffect, useState } from "react";
import { SAVED_CHECK_DURATION_MS } from "./constants";
import { useSavedCount } from "./useFiles";

export function useSavedFlash() {
  const savedCount = useSavedCount();
  const [fadedCount, setFadedCount] = useState(0);

  useEffect(() => {
    if (savedCount === 0) return;
    const timer = setTimeout(() => setFadedCount(savedCount), SAVED_CHECK_DURATION_MS);
    return () => clearTimeout(timer);
  }, [savedCount]);

  return savedCount !== 0 && savedCount !== fadedCount;
}
