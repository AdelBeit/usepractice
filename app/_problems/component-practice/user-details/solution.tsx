import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { profileApi } from "../_lib/mock-api";
import type { Profile } from "../_lib/mock-api";

function ProfileForm({ profile }: { profile: Profile }) {
   const queryClient = useQueryClient();
   const [values, setValues] = useState(profile);
   const save = useMutation({
      mutationFn: profileApi.save,
      onSuccess: (saved) => queryClient.setQueryData(["profile"], saved),
   });

   return (
      <form
         className="grid gap-3"
         onSubmit={(event) => {
            event.preventDefault();
            save.mutate(values);
         }}
      >
         <label className="grid gap-1">
            First Name
            <input value={values.firstName} onChange={(event) => setValues({ ...values, firstName: event.target.value })} />
         </label>
         <label className="grid gap-1">
            Last Name
            <input value={values.lastName} onChange={(event) => setValues({ ...values, lastName: event.target.value })} />
         </label>
         <label className="grid gap-1">
            Email
            <input value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} />
         </label>
         <button type="submit" disabled={save.isPending}>
            Save
         </button>
      </form>
   );
}

export function UserDetails() {
   const { data } = useQuery({ queryKey: ["profile"], queryFn: profileApi.get });

   if (!data) return <p>Loading...</p>;
   return <ProfileForm profile={data} />;
}
