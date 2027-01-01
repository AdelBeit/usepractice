"use client";

import { useState } from "react";
import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type MaskedInputProps = { label: string; mask: string; defaultValue?: string; onChange?: (digits: string) => void };

function Field({ MaskedInput, label, mask, defaultValue }: MaskedInputProps & { MaskedInput: ComponentType<MaskedInputProps> }) {
   const [raw, setRaw] = useState(defaultValue ?? "");
   return (
      <div className="grid gap-1">
         <MaskedInput label={label} mask={mask} defaultValue={defaultValue} onChange={setRaw} />
         <p>
            Raw {label}: {raw === "" ? "empty" : raw}
         </p>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   const MaskedInput = exported<ComponentType<MaskedInputProps>>(userModule, "MaskedInput");
   return (
      <div className="grid gap-6">
         <Field MaskedInput={MaskedInput} label="Card number" mask="#### #### #### ####" />
         <Field MaskedInput={MaskedInput} label="Expiry" mask="## / ##" />
         <Field MaskedInput={MaskedInput} label="Zip" mask="#####" />
         <Field MaskedInput={MaskedInput} label="Phone" mask="(###) ###-####" defaultValue="5551234567" />
      </div>
   );
}
