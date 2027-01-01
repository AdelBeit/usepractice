"use client";

import { useState } from "react";
import type { ComponentType, ReactNode } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type ModalProps = {
   open: boolean;
   onClose: () => void;
   title: string;
   children: ReactNode;
};

function Demo({ Modal }: { Modal: ComponentType<ModalProps> }) {
   const [open, setOpen] = useState(false);
   return (
      <div>
         <button type="button" onClick={() => setOpen(true)}>Open dialog</button>
         <Modal open={open} onClose={() => setOpen(false)} title="Delete project">
            <p>This cannot be undone.</p>
            <label className="block">
               Type the project name to confirm <input type="text" />
            </label>
            <button type="button" onClick={() => setOpen(false)}>Delete</button>
         </Modal>
         {Array.from({ length: 30 }, (_, i) => (
            <p key={i} className="mt-4 opacity-70">Page content {i + 1}. Scroll to check the scroll lock.</p>
         ))}
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo Modal={exported<ComponentType<ModalProps>>(userModule, "Modal")} />
      </div>
   );
}
