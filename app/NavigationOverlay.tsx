"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { endNavigation, startNavigation, useNavigationPending } from "./navigation-state";

export function NavigationOverlay() {
  const pending = useNavigationPending();
  const pathname = usePathname();
  const shown = useRef(pathname);

  useEffect(() => {
    shown.current = pathname;
    endNavigation();
  }, [pathname]);

  useEffect(() => {
    const onPopState = () => {
      if (window.location.pathname !== shown.current) startNavigation();
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const root = document.getElementById("app-root");
    if (!root) return;
    root.toggleAttribute("inert", pending);
    root.setAttribute("aria-busy", String(pending));
    return () => {
      root.removeAttribute("inert");
      root.removeAttribute("aria-busy");
    };
  }, [pending]);

  if (!pending) return null;

  return (
    <div
      role="status"
      aria-label="Loading"
      className="nav-overlay fixed inset-0 z-50 grid place-items-center overscroll-contain bg-(--background)/50 backdrop-blur-sm"
    >
      <div className="size-10 rounded-full border-4 border-current/20 border-t-current motion-safe:animate-spin" />
    </div>
  );
}
