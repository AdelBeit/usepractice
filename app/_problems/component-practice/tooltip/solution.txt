import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { HTMLAttributes, ReactElement, ReactNode } from "react";
import { createPortal } from "react-dom";

export type Side = "top" | "bottom" | "left" | "right";
export type Align = "start" | "center" | "end";

export type TooltipProps = {
   content: ReactNode;
   children: ReactElement<HTMLAttributes<HTMLElement>>;
   delayMs?: number;
} & ({ placement?: "top" | "bottom"; align?: Align } | { placement: "left" | "right"; align?: never });

const GAP = 8;
const OPPOSITE: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" };

function place(anchor: DOMRect, tip: DOMRect, placement: Side, align: Align) {
   const view = document.documentElement;
   const room: Record<Side, number> = {
      top: anchor.top,
      bottom: view.clientHeight - anchor.bottom,
      left: anchor.left,
      right: view.clientWidth - anchor.right,
   };
   const needed = (placement === "top" || placement === "bottom" ? tip.height : tip.width) + GAP;
   const side = room[placement] >= needed ? placement : OPPOSITE[placement];

   if (side === "left" || side === "right") {
      return {
         top: anchor.top + (anchor.height - tip.height) / 2,
         left: side === "left" ? anchor.left - GAP - tip.width : anchor.right + GAP,
      };
   }
   const left = align === "start" ? anchor.left : align === "end" ? anchor.right - tip.width : anchor.left + (anchor.width - tip.width) / 2;
   return { top: side === "top" ? anchor.top - GAP - tip.height : anchor.bottom + GAP, left };
}

export function Tooltip({ content, children, delayMs = 300, placement = "top", align = "center" }: TooltipProps) {
   const id = useId();
   const [open, setOpen] = useState(false);
   const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
   const [anchor, setAnchor] = useState<HTMLElement | null>(null);
   const [hovered, setHovered] = useState(false);
   const tip = useRef<HTMLDivElement>(null);

   function hide() {
      setHovered(false);
      setOpen(false);
      setPosition(null);
   }

   useEffect(() => {
      if (!hovered) return;
      const timer = setTimeout(() => setOpen(true), delayMs);
      return () => clearTimeout(timer);
   }, [hovered, delayMs]);

   useEffect(() => {
      if (!open) return;
      window.addEventListener("scroll", hide, true);
      return () => window.removeEventListener("scroll", hide, true);
   }, [open]);

   useLayoutEffect(() => {
      if (!open || !anchor || !tip.current) return;
      setPosition(place(anchor.getBoundingClientRect(), tip.current.getBoundingClientRect(), placement, align));
   }, [open, anchor, placement, align]);

   const own = children.props;

   const trigger = cloneElement(children, {
      "aria-describedby": open ? id : own["aria-describedby"],
      onMouseEnter: (event) => {
         own.onMouseEnter?.(event);
         setAnchor(event.currentTarget);
         setHovered(true);
      },
      onMouseLeave: (event) => {
         own.onMouseLeave?.(event);
         hide();
      },
      onFocus: (event) => {
         own.onFocus?.(event);
         setAnchor(event.currentTarget);
         setOpen(true);
      },
      onBlur: (event) => {
         own.onBlur?.(event);
         hide();
      },
      onKeyDown: (event) => {
         own.onKeyDown?.(event);
         if (event.key === "Escape") hide();
      },
   });

   return (
      <>
         {trigger}
         {open
            ? createPortal(
                 <div
                    ref={tip}
                    id={id}
                    role="tooltip"
                    className="pointer-events-none rounded bg-gray-900 px-2 py-1 text-sm text-white"
                    style={{ position: "fixed", top: position?.top ?? 0, left: position?.left ?? 0, visibility: position ? "visible" : "hidden" }}
                 >
                    {content}
                 </div>,
                 document.body,
              )
            : null}
      </>
   );
}

function typeChecks() {
   void Tooltip({ content: "Save", placement: "top", align: "start", children: <button>Save</button> });
   // @ts-expect-error align only applies to top and bottom
   void Tooltip({ content: "Save", placement: "left", align: "start", children: <button>Save</button> });
   void Tooltip({ content: "Save", placement: "right", children: <button>Save</button> });
}
void typeChecks;
