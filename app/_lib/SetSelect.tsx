"use client";

import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink } from "../NavLink";
import { getSet, listPath, PROBLEM_SETS, SET_IDS } from "./problem-set";
import type { SetId } from "./problem-set";

export function SetSelect({ value }: { value: SetId }) {
  const title = PROBLEM_SETS[value].title;
  const [menuKey, setMenuKey] = useState(0);

  // Next hides a page you leave and shows it again later. Headless UI's menu ignores outside clicks after that, so it gets a fresh one (tailwindlabs/headlessui#3880).
  useEffect(() => () => setMenuKey((key) => key + 1), []);

  if (SET_IDS.length < 2) return title;

  return (
    <Menu key={menuKey} as="span" className="relative inline-block max-w-full align-top">
      <MenuButton
        aria-label={`Problem set (${title})`}
        className="group inline-flex max-w-full cursor-pointer items-center gap-3 rounded-sm border-0 bg-transparent px-3 py-1.5 text-left shadow-[inset_0_1px_5px_rgb(0_0_0/30%)] data-open:shadow-[inset_0_1px_5px_rgb(0_0_0/14%)] hover:bg-current/5 focus-visible:outline-2 focus-visible:outline-offset-2 data-open:bg-current/5"
      >
        {title}
        <ChevronDown aria-hidden="true" className="size-5 shrink-0 opacity-70 group-data-open:rotate-180" />
      </MenuButton>
      <MenuItems
        as="span"
        modal={false}
        className="absolute top-full left-0 z-30 mt-2 block w-full min-w-44 rounded-md border border-current/15 bg-(--background) p-1 text-base font-normal tracking-normal text-(--foreground) shadow-lg outline-none"
      >
        {SET_IDS.map((id) => (
          <MenuItem key={id}>
            <NavLink
              href={listPath(getSet(id))}
              aria-current={id === value ? "page" : undefined}
              className="flex items-center justify-between gap-3 rounded px-3 py-2 data-focus:bg-current/10"
            >
              {PROBLEM_SETS[id].title}
              {id === value ? <Check aria-hidden="true" className="size-4 shrink-0 opacity-75" /> : null}
            </NavLink>
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  );
}
