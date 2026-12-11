"use client";

import { useLayoutEffect } from "react";
import { readThemeId, subscribeTheme } from "./useTheme";

// Other pages of the site are not themed, so the attribute is removed on the way out.
export function ThemeApplier() {
  useLayoutEffect(() => {
    const apply = () => {
      document.documentElement.dataset.interviewPracticeTheme = readThemeId();
    };
    apply();
    const unsubscribe = subscribeTheme(apply);
    return () => {
      unsubscribe();
      delete document.documentElement.dataset.interviewPracticeTheme;
    };
  }, []);

  return null;
}
