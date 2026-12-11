import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { likeApi } from "../_lib/mock-api";

type LikeState = { liked: boolean; count: number };

export function LikeButton({ postId }: { postId: string }) {
   const queryClient = useQueryClient();
   const queryKey = ["like", postId];
   const mutationKey = ["toggle-like", postId];
   const { data } = useQuery({ queryKey, queryFn: () => likeApi.get(postId) });

   const toggle = useMutation({
      mutationKey,
      mutationFn: () => likeApi.toggle(postId),
      onMutate: async () => {
         await queryClient.cancelQueries({ queryKey });
         const previous = queryClient.getQueryData<LikeState>(queryKey);
         queryClient.setQueryData<LikeState>(queryKey, (current) =>
            current && { liked: !current.liked, count: current.count + (current.liked ? -1 : 1) },
         );
         return { previous };
      },
      onError: (_error, _variables, context) => {
         queryClient.setQueryData<LikeState>(queryKey, context?.previous);
      },
      onSettled: () => {
         // Only the last of several in-flight toggles refetches, so a stale response can't overwrite a newer click.
         if (queryClient.isMutating({ mutationKey }) === 1) {
            queryClient.invalidateQueries({ queryKey });
         }
      },
   });

   if (!data) return <p>Loading...</p>;

   return (
      <div className="grid gap-2">
         <div className="flex items-center gap-2">
            <button type="button" onClick={() => toggle.mutate()}>
               {data.liked ? "Unlike" : "Like"}
            </button>
            <span>{data.count} likes</span>
         </div>
         {toggle.isError && <p role="alert">Could not update your like</p>}
      </div>
   );
}
