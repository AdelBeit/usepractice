"use client";

import { ExternalLink } from "lucide-react";
import { useRef } from "react";
import { useCommand } from "./command-registry";
import { OVERLAY_BUTTON } from "./constants";
import { ShortcutHint, useShortcutOf } from "./ShortcutHint";

export function OpenPreviewLink({ href, label, active = true }: { href: string; label: string; active?: boolean }) {
  const link = useRef<HTMLAnchorElement>(null);
  const shortcutOf = useShortcutOf();

  useCommand("openPreview", () => link.current?.click(), active);

  return (
    <a ref={link} href={href} target="_blank" rel="noopener" aria-label={label} title={`${label} (${shortcutOf("openPreview")})`} className={`relative ${OVERLAY_BUTTON}`}>
      <ExternalLink aria-hidden="true" className="size-4" />
      <ShortcutHint command="openPreview" className="right-full top-1/2 mr-1 -translate-y-1/2" />
    </a>
  );
}
