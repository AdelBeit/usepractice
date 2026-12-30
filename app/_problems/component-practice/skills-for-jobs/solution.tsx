import { useState } from "react";

export type Job = { id: string; name: string; skillsNeeded: string[] };

export function SkillsForJob({ jobs }: { jobs: Job[] }) {
   const [checked, setChecked] = useState<string[]>([]);

   const skills = [...new Set(jobs.flatMap((job) => job.skillsNeeded))];
   const matchingJobs = jobs.filter((job) => job.skillsNeeded.some((skill) => checked.includes(skill)));

   const toggle = (skill: string) =>
      setChecked((current) => (current.includes(skill) ? current.filter((item) => item !== skill) : [...current, skill]));

   return (
      <div>
         <div>
            {skills.map((skill) => (
               <label key={skill}>
                  <input type="checkbox" checked={checked.includes(skill)} onChange={() => toggle(skill)} />
                  {skill}
               </label>
            ))}
         </div>
         <section>
            <h2>Possible jobs:</h2>
            {matchingJobs.length > 0 ? (
               <ul>
                  {matchingJobs.map((job) => (
                     <li key={job.id}>{job.name}</li>
                  ))}
               </ul>
            ) : (
               <p>No matching jobs</p>
            )}
         </section>
      </div>
   );
}
