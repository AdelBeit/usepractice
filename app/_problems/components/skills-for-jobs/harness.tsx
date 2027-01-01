"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Job = { id: string; name: string; skillsNeeded: string[] };
type SkillsForJobComponent = ComponentType<{ jobs: Job[] }>;

const JOBS: Job[] = [
   { id: "1", name: "Frontend developer", skillsNeeded: ["React", "CSS", "TypeScript"] },
   { id: "2", name: "Backend developer", skillsNeeded: ["Node", "SQL", "TypeScript"] },
   { id: "3", name: "Designer", skillsNeeded: ["Figma", "CSS"] },
];

function Demo({ SkillsForJob }: { SkillsForJob: SkillsForJobComponent }) {
   return (
      <div>
         <SkillsForJob jobs={JOBS} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo SkillsForJob={exported<SkillsForJobComponent>(userModule, "SkillsForJob")} />;
}
