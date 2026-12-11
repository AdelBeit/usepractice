"use client";

import type { ReactNode } from "react";
import { NavLink } from "../NavLink";
import { problemPath } from "./problem-set";
import type { ProblemItem } from "./problem-set";
import { useWorkspace } from "./WorkspaceContext";

type StepLinkProps = { item: ProblemItem | undefined; label: string; className: string; children: ReactNode };

export function StepLink({ item, label, className, children }: StepLinkProps) {
  const set = useWorkspace((state) => state.problemSet);

  if (!item) {
    return (
      <span aria-hidden="true" title={`No ${label.toLowerCase()}`} className={`${className} pointer-events-none opacity-40`}>
        {children}
      </span>
    );
  }

  return (
    <NavLink href={problemPath(set, item)} aria-label={`${label}: ${item.name}`} title={`${label}: ${item.name}`} className={className}>
      {children}
    </NavLink>
  );
}
