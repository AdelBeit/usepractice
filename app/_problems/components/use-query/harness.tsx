"use client";

import { useState } from "react";
import { ApiControls } from "@/app/_lib/ApiControls";
import { fetchUser } from "@/app/_lib/mock-api";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type FetchState<T> = {
   data: T | undefined;
   error: Error | null;
   status: "idle" | "loading" | "success" | "error";
   isFetching: boolean;
   refetch: () => void;
};
type UseQuery = <T>(key: string, fetcher: () => Promise<T>, options?: { enabled?: boolean }) => FetchState<T>;

function UserCard({ id, useQuery }: { id: string; useQuery: UseQuery }) {
   const { data, error, status, isFetching, refetch } = useQuery(`user:${id}`, () => fetchUser(id));
   return (
      <div className="rounded border border-current/20 p-3">
         <p>Status: {status}{isFetching ? " (fetching)" : ""}</p>
         {data && <p>{data.name}</p>}
         {error && <p role="alert">{error.message}</p>}
         <button type="button" onClick={refetch}>Refetch</button>
      </div>
   );
}

function Demo({ useQuery }: { useQuery: UseQuery }) {
   const [id, setId] = useState("u1");
   return (
      <div className="grid gap-4">
         <label>
            User{" "}
            <select value={id} onChange={(e) => setId(e.target.value)}>
               <option value="u1">u1</option>
               <option value="u2">u2</option>
               <option value="u3">u3</option>
            </select>
         </label>
         <UserCard id={id} useQuery={useQuery} />
         <UserCard id={id} useQuery={useQuery} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <>
            <ApiControls />
            <Demo useQuery={exported<UseQuery>(userModule, "useQuery")} />
         </>
      </div>
   );
}
