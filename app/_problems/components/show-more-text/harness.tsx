"use client";

import { useState } from "react";
import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type ShowMoreTextComponent = ComponentType<{ text: string; limit?: number }>;

const SHORT = "Short enough to show in full.";
const LONG =
   "React lets you build user interfaces out of individual pieces called components. Create your own components, then combine them into entire screens, pages and apps. Components can be as small as a button or as large as a whole page.";
const OTHER =
   "State is a component's memory. When it changes, React renders the component again and updates the screen to match what you returned.";

function Demo({ ShowMoreText }: { ShowMoreText: ShowMoreTextComponent }) {
   const [text, setText] = useState(LONG);
   return (
      <div className="grid gap-6">
         <div>
            <ShowMoreText text={text} />
            <button type="button" className="mt-2" onClick={() => setText((t) => (t === LONG ? OTHER : LONG))}>
               Swap the text above
            </button>
         </div>
         <ShowMoreText text={SHORT} />
         <ShowMoreText text={LONG} limit={40} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo ShowMoreText={exported<ShowMoreTextComponent>(userModule, "ShowMoreText")} />
      </div>
   );
}
