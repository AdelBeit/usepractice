import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { FormEvent } from "react";
import { todoApi } from "../_lib/mock-api";
import type { Todo } from "../_lib/mock-api";

const TODOS_KEY = ["todos"];

type Snapshot = { previous: Todo[] | undefined };

export function OptimisticTodos() {
   const queryClient = useQueryClient();
   const [text, setText] = useState("");
   const todos = useQuery({ queryKey: TODOS_KEY, queryFn: todoApi.list });

   async function applyOptimistically(change: (todos: Todo[]) => Todo[]): Promise<Snapshot> {
      await queryClient.cancelQueries({ queryKey: TODOS_KEY });
      const previous = queryClient.getQueryData<Todo[]>(TODOS_KEY);
      queryClient.setQueryData<Todo[]>(TODOS_KEY, (current = []) => change(current));
      return { previous };
   }

   const add = useMutation({
      mutationFn: todoApi.add,
      onMutate: (newText: string) =>
         applyOptimistically((current) => [...current, { id: -Date.now(), text: newText, done: false }]),
      onError: (_error, _text, snapshot) => queryClient.setQueryData(TODOS_KEY, snapshot?.previous),
      onSettled: () => queryClient.invalidateQueries({ queryKey: TODOS_KEY }),
   });

   const toggle = useMutation({
      mutationFn: todoApi.toggle,
      onMutate: (id: number) =>
         applyOptimistically((current) => current.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo))),
      onError: (_error, _id, snapshot) => queryClient.setQueryData(TODOS_KEY, snapshot?.previous),
      onSettled: () => queryClient.invalidateQueries({ queryKey: TODOS_KEY }),
   });

   function handleSubmit(event: FormEvent) {
      event.preventDefault();
      if (!text.trim()) return;
      add.mutate(text.trim());
      setText("");
   }

   if (!todos.data) return <p>Loading todos...</p>;

   return (
      <div className="grid gap-3">
         <form onSubmit={handleSubmit} className="flex gap-2">
            <label>
               New todo <input value={text} onChange={(event) => setText(event.target.value)} />
            </label>
            <button type="submit">Add todo</button>
         </form>
         {add.isError && <p role="alert">Could not add todo</p>}
         {toggle.isError && <p role="alert">Could not update todo</p>}
         <ul>
            {todos.data.map((todo) => {
               const pending = todo.id < 0;
               return (
                  <li key={todo.id} className={pending ? "opacity-50" : undefined}>
                     <label>
                        <input type="checkbox" checked={todo.done} disabled={pending} onChange={() => toggle.mutate(todo.id)} />{" "}
                        {todo.text}
                     </label>
                  </li>
               );
            })}
         </ul>
      </div>
   );
}
