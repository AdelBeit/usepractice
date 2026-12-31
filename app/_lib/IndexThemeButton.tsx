"use client";

import { Palette } from "lucide-react";
import { useId } from "react";
import { runCommand } from "./command-registry";
import { THEMES } from "./themes";
import { useTheme } from "./useTheme";

const lightThemes = THEMES.filter(({ mode }) => mode === "light");
const darkThemes = THEMES.filter(({ mode }) => mode === "dark");
const indexThemes = [...lightThemes, ...darkThemes];

export function IndexThemeButton() {
  const { theme, setTheme } = useTheme();
  const groupName = useId();

  return (
    <>
      <button
        type="button"
        onClick={() => runCommand("changeTheme")}
        className="inline-flex min-h-11 items-center gap-2 rounded border border-current/30 px-3 py-1.5 text-sm outline-offset-2 hover:border-current focus-visible:outline-2 focus-visible:outline-current md:hidden"
      >
        <Palette aria-hidden="true" className="size-4" />
        Theme
      </button>
      <fieldset className="hidden items-center md:flex">
        <legend className="sr-only">Theme</legend>
        {indexThemes.map(({ id, name, colors }, index) => (
          <label key={id} title={name} className={`relative block size-11 cursor-pointer${index === lightThemes.length ? " ms-4" : ""}`}>
            <input
              type="radio"
              name={groupName}
              value={id}
              checked={theme.id === id}
              onChange={() => setTheme(id)}
              className="peer sr-only"
            />
            <span className="sr-only">{name}</span>
            <span
              aria-hidden="true"
              className="absolute inset-[10%] flex flex-col justify-center gap-[3px] overflow-hidden rounded-md border border-current/30 px-1.5 outline-offset-2 hover:border-current peer-checked:border-current peer-checked:outline peer-focus-visible:outline-2"
              style={{ backgroundColor: colors.background }}
            >
              <span className="h-0.5 w-3 rounded-full" style={{ backgroundColor: colors.foreground }} />
              <span className="ml-1 flex gap-0.5">
                <span className="h-0.5 w-1.5 rounded-full" style={{ backgroundColor: colors.keyword }} />
                <span className="h-0.5 w-2.5 rounded-full" style={{ backgroundColor: colors.string }} />
              </span>
              <span className="h-0.5 w-2.5 rounded-full" style={{ backgroundColor: colors.accent }} />
            </span>
          </label>
        ))}
      </fieldset>
    </>
  );
}
