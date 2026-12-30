import { ExternalLink } from "lucide-react";
import { OVERLAY_BUTTON } from "./constants";

export function OpenPreviewLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener" aria-label={label} title={label} className={OVERLAY_BUTTON}>
      <ExternalLink aria-hidden="true" className="size-4" />
    </a>
  );
}
