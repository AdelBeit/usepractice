"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type AutosaveNoteProps = { save: (text: string) => Promise<void> };

function fakeSave(text: string): Promise<void> {
   console.log("save called with", JSON.stringify(text));
   return new Promise((resolve, reject) => {
      setTimeout(() => (text.includes("fail") ? reject(new Error("Server said no")) : resolve()), 700);
   });
}

function Demo({ AutosaveNote }: { AutosaveNote: ComponentType<AutosaveNoteProps> }) {
   return (
      <div>
         <AutosaveNote save={fakeSave} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo AutosaveNote={exported<ComponentType<AutosaveNoteProps>>(userModule, "AutosaveNote")} />;
}
