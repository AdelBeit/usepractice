"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type TagInputProps = {
   initialTags?: string[];
   max?: number;
   onChange?: (tags: string[]) => void;
};
type TagInputComponent = ComponentType<TagInputProps>;

function Demo({ TagInput }: { TagInput: TagInputComponent }) {
   return (
      <div>
         <div className="grid gap-8">
            <TagInput initialTags={["react", "hooks"]} onChange={(tags) => console.log("tags", tags)} />
            <form onSubmit={(event) => { event.preventDefault(); alert("form submitted"); }}>
               <TagInput max={3} />
            </form>
         </div>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo TagInput={exported<TagInputComponent>(userModule, "TagInput")} />;
}
