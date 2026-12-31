import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

export type MenuItem = { label: string; onSelect: () => void };

export function DropdownMenu({ label, items }: { label: string; items: MenuItem[] }) {
   const [open, setOpen] = useState(false);
   const containerRef = useRef<HTMLDivElement>(null);
   const buttonRef = useRef<HTMLButtonElement>(null);
   const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
   const firstFocus = useRef(0);

   useEffect(() => {
      if (!open) return;
      itemRefs.current[firstFocus.current]?.focus();

      function closeOnOutsideClick(event: MouseEvent) {
         if (event.target instanceof Node && !containerRef.current?.contains(event.target)) close();
      }
      document.addEventListener("mousedown", closeOnOutsideClick);
      return () => document.removeEventListener("mousedown", closeOnOutsideClick);
   }, [open]);

   function openAt(index: number) {
      firstFocus.current = index;
      setOpen(true);
   }

   function close() {
      setOpen(false);
      buttonRef.current?.focus();
   }

   function focusItem(index: number) {
      itemRefs.current[(index + items.length) % items.length]?.focus();
   }

   function onButtonKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowDown") openAt(0);
      else if (event.key === "ArrowUp") openAt(items.length - 1);
      else return;
      event.preventDefault();
   }

   function onItemKeyDown(event: KeyboardEvent, index: number) {
      if (event.key === "ArrowDown") focusItem(index + 1);
      else if (event.key === "ArrowUp") focusItem(index - 1);
      else if (event.key === "Home") focusItem(0);
      else if (event.key === "End") focusItem(items.length - 1);
      else if (event.key === "Escape" || event.key === "Tab") close();
      else return;
      event.preventDefault();
   }

   return (
      <div ref={containerRef}>
         <button
            ref={buttonRef}
            type="button"
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => (open ? setOpen(false) : openAt(0))}
            onKeyDown={onButtonKeyDown}
         >
            {label}
         </button>
         {open && (
            <div role="menu" aria-label={label} className="grid">
               {items.map((item, index) => (
                  <button
                     key={item.label}
                     ref={(node) => {
                        itemRefs.current[index] = node;
                     }}
                     type="button"
                     role="menuitem"
                     onKeyDown={(event) => onItemKeyDown(event, index)}
                     onClick={() => {
                        item.onSelect();
                        close();
                     }}
                  >
                     {item.label}
                  </button>
               ))}
            </div>
         )}
      </div>
   );
}
