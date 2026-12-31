import { Providers } from "./providers";
// Two answers to the same problem. To run the Redux one, change "./zustand/Bills" to "./redux/Bills".
import { Bills } from "./zustand/Bills";

export default function Page() {
   return (
      <Providers>
         <Bills />
      </Providers>
   );
}
