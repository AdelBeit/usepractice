import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { FormEvent } from "react";
import { bookmarkApi } from "../_lib/mock-api";

export function BookmarkList() {
   const queryClient = useQueryClient();
   const [title, setTitle] = useState("");
   const [url, setUrl] = useState("");

   const bookmarks = useQuery({ queryKey: ["bookmarks"], queryFn: () => bookmarkApi.list() });

   const add = useMutation({
      mutationFn: bookmarkApi.add,
      onSuccess: () => {
         setTitle("");
         setUrl("");
         return queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      },
   });

   const remove = useMutation({
      mutationFn: bookmarkApi.remove,
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["bookmarks"] }),
   });

   function onSubmit(event: FormEvent) {
      event.preventDefault();
      if (!title.trim() || !url.trim()) return;
      add.mutate({ title: title.trim(), url: url.trim() });
   }

   return (
      <div className="grid gap-4">
         {bookmarks.isPending && <p>Loading bookmarks...</p>}
         {bookmarks.isError && <p role="alert">Could not load bookmarks</p>}
         {bookmarks.data && (
            <ul>
               {bookmarks.data.map((bookmark) => (
                  <li key={bookmark.id}>
                     <a href={bookmark.url}>{bookmark.title}</a>{" "}
                     <button type="button" onClick={() => remove.mutate(bookmark.id)}>
                        Remove {bookmark.title}
                     </button>
                  </li>
               ))}
            </ul>
         )}
         <form onSubmit={onSubmit} className="grid gap-2">
            <label className="grid gap-1">
               Title
               <input value={title} onChange={(event) => setTitle(event.target.value)} />
            </label>
            <label className="grid gap-1">
               URL
               <input value={url} onChange={(event) => setUrl(event.target.value)} />
            </label>
            <button type="submit" disabled={add.isPending}>
               {add.isPending ? "Adding..." : "Add bookmark"}
            </button>
            {add.isError && <p role="alert">Could not add bookmark</p>}
         </form>
      </div>
   );
}
