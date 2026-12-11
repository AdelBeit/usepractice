"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { startNavigation } from "./navigation-state";

export function NavLink({ onNavigate, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      onNavigate={(event) => {
        let cancelled = false;
        onNavigate?.({
          preventDefault: () => {
            cancelled = true;
            event.preventDefault();
          },
        });
        if (!cancelled) startNavigation(String(props.href));
      }}
    />
  );
}
