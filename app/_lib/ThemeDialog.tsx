"use client";

import { Description, Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react";
import { Check, X } from "lucide-react";
import { useId, useState } from "react";
import type { KeyboardEvent } from "react";
import { useCommand } from "./command-registry";
import { THEMES } from "./themes";
import { useTheme } from "./useTheme";

const FOCUS_RING = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current";

// Copies of the workspace's own pieces, painted in the theme being looked at. Not interactive.
function ThemeSample() {
  return (
    <div inert className="flex flex-col gap-4 text-sm">
      <div className="-mx-6 -mt-6 flex h-10 items-stretch border-b border-current/10 px-4">
        <span className="relative flex items-center px-3 font-semibold after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-full after:bg-current">
          App.tsx
        </span>
        <span className="flex items-center px-3 font-medium">Result</span>
      </div>
      <div className="flex items-center gap-3">
        <h3 className="text-xl font-semibold">Accordion</h3>
        <label className="ml-auto flex items-center gap-2">
          <input type="checkbox" checked readOnly className="size-4" />
          Done
        </label>
      </div>
      <p className="leading-relaxed">
        Show one panel at a time. The <a href="#">brief</a> lists the rest.
      </p>
      <pre className="overflow-x-auto rounded border border-current/20 p-3 font-mono text-xs leading-relaxed">
        <span className="italic text-(--syn-comment)">{"// One panel open at a time"}</span>
        {"\n"}
        <span className="text-(--syn-keyword)">export function</span> <span className="text-(--syn-function)">Accordion</span>
        {"({ items }: "}
        <span className="text-(--syn-type)">Props</span>
        {") {\n  "}
        <span className="text-(--syn-keyword)">const</span> {"["}
        <span className="bg-(--selection)">open</span>
        {", setOpen] = "}
        <span className="text-(--syn-function)">useState</span>
        {"("}
        <span className="text-(--syn-constant)">false</span>
        {");\n  "}
        <span className="text-(--syn-keyword)">return</span> {"<"}
        <span className="text-(--syn-tag)">Panel</span> <span className="text-(--syn-attribute)">title</span>
        {"="}
        <span className="text-(--syn-string)">{'"Intro"'}</span> <span className="text-(--syn-attribute)">size</span>
        {"={items."}
        <span className="text-(--syn-property)">length</span>
        {" + "}
        <span className="text-(--syn-number)">1</span>
        {"} />;\n}"}
      </pre>
      <div className="flex gap-2">
        <input aria-label="Name" defaultValue="accordion" className="min-w-0 flex-1 bg-(--background) py-1" />
        <button type="button" className="rounded border border-current/30 px-3 py-1">
          Run
        </button>
      </div>
      <p className="rounded border border-(--error)/50 bg-(--error)/10 p-3 text-(--error)">TypeError: items is undefined</p>
    </div>
  );
}

// Picking a theme repaints only the sample. Closing the dialog, any way, applies the picked theme to the page.
export function ThemeDialog() {
  const { theme, setTheme } = useTheme();
  const [picked, setPicked] = useState<string | null>(null);
  const idPrefix = useId();
  const optionId = (id: string) => `${idPrefix}-${id}`;

  useCommand("changeTheme", () => setPicked(theme.id));

  function close() {
    if (picked !== null && picked !== theme.id) setTheme(picked);
    setPicked(null);
  }

  function pick(id: string) {
    setPicked(id);
    document.getElementById(optionId(id))?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const index = THEMES.findIndex(({ id }) => id === picked);
    const last = THEMES.length - 1;
    const next = { ArrowDown: index >= last ? 0 : index + 1, ArrowUp: index <= 0 ? last : index - 1, Home: 0, End: last }[event.key];
    if (next !== undefined) {
      event.preventDefault();
      pick(THEMES[next].id);
    } else if (event.key === "Enter") {
      event.preventDefault();
      close();
    }
  }

  return (
    <Dialog open={picked !== null} onClose={close} className="relative z-40">
      <DialogBackdrop className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
      <div className="fixed inset-0 grid place-items-center overflow-y-auto p-4">
        <DialogPanel className="flex w-full max-w-3xl overflow-hidden rounded-xl bg-(--background) shadow-2xl max-sm:flex-col">
          <div className="flex shrink-0 flex-col gap-3 border-current/20 p-4 max-sm:border-b sm:w-60 sm:border-r">
            <DialogTitle as="h2" className="px-2">
              Theme
            </DialogTitle>
            <ul role="listbox" aria-label="Themes" onKeyDown={onKeyDown} className="flex flex-col gap-0.5 text-sm">
              {THEMES.map(({ id, name }) => (
                <li
                  key={id}
                  id={optionId(id)}
                  role="option"
                  aria-selected={id === picked}
                  tabIndex={id === picked ? 0 : -1}
                  data-autofocus={id === picked ? "" : undefined}
                  onClick={() => pick(id)}
                  className={`flex min-h-11 cursor-pointer items-center gap-2 rounded px-2 ${FOCUS_RING} ${id === picked ? "bg-current/[0.06] font-semibold" : "hover:bg-current/[0.04]"}`}
                >
                  <Check aria-hidden="true" className={`size-4 shrink-0 ${id === picked ? "" : "invisible"}`} />
                  <span className={`min-w-0 flex-1 truncate ${id === theme.id ? "font-bold" : ""}`}>
                    {name}
                    {id === theme.id ? (
                      <>
                        <span aria-hidden="true"> *</span>
                        <span className="sr-only">, current theme</span>
                      </>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
            <Description className="mt-auto px-2 text-xs leading-relaxed">Closing the dialog applies the selected theme.</Description>
          </div>
          <div data-interview-practice-theme-sample={picked ?? theme.id} className="relative min-w-0 flex-1 bg-(--background) p-6 text-(--foreground)">
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              title="Close"
              className={`absolute right-2 top-1 z-10 flex size-9 items-center justify-center rounded border-0 p-0 hover:bg-current/10 ${FOCUS_RING}`}
            >
              <X aria-hidden="true" className="size-4" />
            </button>
            <ThemeSample />
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
