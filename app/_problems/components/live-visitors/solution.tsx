import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { fetchVisitors } from "../_lib/mock-api";

export function LiveVisitors() {
   const [live, setLive] = useState(true);
   const { data, isError, isRefetching } = useQuery({
      queryKey: ["visitors"],
      queryFn: fetchVisitors,
      refetchInterval: live ? 2000 : false,
   });

   return (
      <div className="grid gap-2">
         <p>{data === undefined ? "Loading..." : `${data} visitors online`}</p>
         <label className="flex items-center gap-2">
            <input type="checkbox" checked={live} onChange={(event) => setLive(event.target.checked)} />
            Live updates
         </label>
         {isRefetching && <p>Updating...</p>}
         {isError && <p role="alert">Connection lost, retrying...</p>}
      </div>
   );
}
