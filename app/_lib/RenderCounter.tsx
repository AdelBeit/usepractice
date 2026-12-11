"use client";

import { Profiler, useRef } from "react";
import type { ReactNode } from "react";

// Profiler only reports in development builds.
export function RenderCounter({ label = "Renders", children }: { label?: string; children: ReactNode }) {
  const output = useRef<HTMLOutputElement>(null);
  const count = useRef(0);

  function onRender() {
    count.current += 1;
    if (output.current) output.current.textContent = String(count.current);
  }

  return (
    <div className="grid gap-1">
      <Profiler id={label} onRender={onRender}>
        {children}
      </Profiler>
      <p className="text-sm opacity-60">
        {label}: <output ref={output} />
      </p>
    </div>
  );
}
