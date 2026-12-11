"use client";

import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { getSet, isSetId, listPath, PROBLEM_SETS, SET_IDS } from "./problem-set";
import type { SetId } from "./problem-set";

export function SetSelect({ value }: { value: SetId }) {
  const router = useRouter();

  if (SET_IDS.length < 2) return PROBLEM_SETS[value].title;

  return (
    <span className="relative inline-flex max-w-full items-center">
      <select
        aria-label="Problem set"
        value={value}
        onChange={(event) => {
          if (isSetId(event.target.value)) router.push(listPath(getSet(event.target.value)));
        }}
        className="field-sizing-content max-w-full cursor-pointer appearance-none rounded-lg border-current/20 py-1 pr-10 pl-3 *:bg-(--background) *:text-base *:font-normal *:text-(--foreground) hover:border-current/50"
      >
        {SET_IDS.map((id) => (
          <option key={id} value={id}>
            {PROBLEM_SETS[id].title}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 size-5" />
    </span>
  );
}
