import { useState } from "react";

type Todo = { text: string; done: boolean };

export function TodoList() {
   const [todos, setTodos] = useState<Todo[]>([]);
   const [text, setText] = useState("");

   const addTodo = () => {
      if (!text.trim()) return;
      setTodos((current) => [...current, { text, done: false }]);
      setText("");
   };

   const toggleTodo = (index: number) => {
      setTodos((current) => current.map((todo, i) => (i === index ? { ...todo, done: !todo.done } : todo)));
   };

   return (
      <div className="grid gap-3">
         <ul>
            {todos.map((todo, index) => (
               <li key={index}>
                  <label>
                     <input type="checkbox" checked={todo.done} onChange={() => toggleTodo(index)} /> {todo.done ? <s>{todo.text}</s> : todo.text}
                  </label>
               </li>
            ))}
         </ul>
         <input value={text} onChange={(event) => setText(event.target.value)} />
         <button type="button" onClick={addTodo}>Add todo</button>
      </div>
   );
}
