import { useActionState } from "react";

type State = { comments: string[]; error: string | null };

function addComment(prev: State, formData: FormData): State {
   const comment = String(formData.get("comment")).trim();
   if (!comment) return { ...prev, error: "Comment cannot be empty" };
   return { comments: [...prev.comments, comment], error: null };
}

export function CommentBox() {
   const [state, action] = useActionState(addComment, { comments: [], error: null });

   return (
      <div className="grid gap-4">
         <form action={action} className="flex gap-2">
            <input name="comment" aria-label="Comment" />
            <button type="submit">Add</button>
         </form>
         {state.error && <p role="alert">{state.error}</p>}
         <ul>
            {state.comments.map((comment, index) => (
               <li key={index}>{comment}</li>
            ))}
         </ul>
      </div>
   );
}
