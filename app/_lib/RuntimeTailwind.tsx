"use client";

import { useEffect } from "react";

let started = false;

// Tailwind only builds classes found in the source, so classes typed in the editor need its in-browser build (theme and utilities only, so the page's base styles stay). Its utilities go in the `learner` layer, see globals.css.
export function RuntimeTailwind() {
  useEffect(() => {
    if (started) return;
    started = true;
    const style = document.createElement("style");
    style.setAttribute("type", "text/tailwindcss");
    style.textContent = '@import "tailwindcss/theme" layer(theme); @import "tailwindcss/utilities" layer(learner);';
    document.head.appendChild(style);
    void import("@tailwindcss/browser");
  }, []);

  return null;
}
