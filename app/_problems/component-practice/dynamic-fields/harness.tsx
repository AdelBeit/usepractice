"use client";

import { useState } from "react";
import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Invite = { email: string; role: "Viewer" | "Editor" };
type InviteFormProps = { onSubmit: (invites: Invite[]) => void };

function Demo({ InviteForm }: { InviteForm: ComponentType<InviteFormProps> }) {
   const [sent, setSent] = useState<{ email: string; role: string }[] | null>(null);
   return (
      <div className="grid gap-4">
         <InviteForm onSubmit={setSent} />
         {sent ? <pre className="text-sm">{JSON.stringify(sent, null, 2)}</pre> : null}
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo InviteForm={exported<ComponentType<InviteFormProps>>(userModule, "InviteForm")} />
      </div>
   );
}
