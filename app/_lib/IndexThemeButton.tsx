"use client";

import { Palette } from "lucide-react";
import { runCommand } from "./command-registry";

export function IndexThemeButton() {
  return (
    <button
      type="button"
      onClick={() => runCommand("changeTheme")}
      className="inline-flex items-center gap-2 rounded border border-current/30 px-3 py-1.5 text-sm outline-offset-2 hover:border-current focus-visible:outline-2 focus-visible:outline-current"
    >
      <Palette aria-hidden="true" className="size-4" />
      Theme
    </button>
  );
}
