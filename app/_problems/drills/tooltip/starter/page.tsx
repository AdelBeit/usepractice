import { Tooltip } from "./Tooltip";

export default function Page() {
   return (
      <div className="mx-auto w-full max-w-md">
         <div className="flex gap-6 pt-10">
            <Tooltip content="Save your work">
               <button type="button">Save</button>
            </Tooltip>
            <Tooltip content="Opens the help page" placement="bottom" delayMs={300}>
               <a href="#help">Help</a>
            </Tooltip>
         </div>
      </div>
   );
}
