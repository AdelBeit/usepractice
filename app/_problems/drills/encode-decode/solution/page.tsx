import { caesar, runLength } from "./algorithms";
import { CodecForms } from "./CodecForms";

export default function Page() {
   return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-10">
         {[runLength, caesar].map((algorithm) => (
            <section key={algorithm.name} aria-label={algorithm.name}>
               <h2 className="mb-4 font-semibold">{algorithm.name}</h2>
               <CodecForms algorithm={algorithm} />
            </section>
         ))}
      </div>
   );
}
