import { useEffect, useId, useRef } from "react";
import type { KeyboardEvent, MouseEvent, ReactNode } from "react";
import { createPortal } from "react-dom";

export type ModalProps = {
   open: boolean;
   onClose: () => void;
   title: string;
   children: ReactNode;
};

const FOCUSABLE = "button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]";

export function Modal({ open, onClose, title, children }: ModalProps) {
   const titleId = useId();
   const dialogRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      if (!open) return;
      const opener = document.activeElement;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      dialogRef.current?.focus();
      return () => {
         document.body.style.overflow = previousOverflow;
         if (opener instanceof HTMLElement) opener.focus();
      };
   }, [open]);

   if (!open) return null;

   function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
      if (event.target === event.currentTarget) onClose();
   }

   function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const items = event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE);
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === event.currentTarget)) {
         event.preventDefault();
         last.focus();
      } else if (!event.shiftKey && active === last) {
         event.preventDefault();
         first.focus();
      }
   }

   return createPortal(
      <div className="fixed inset-0 grid place-items-center bg-black/50" onClick={handleBackdropClick}>
         <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            onKeyDown={handleKeyDown}
            className="grid gap-3 rounded bg-white p-6 text-black"
         >
            <h2 id={titleId}>{title}</h2>
            {children}
            <button type="button" onClick={onClose}>Close</button>
         </div>
      </div>,
      document.body,
   );
}
