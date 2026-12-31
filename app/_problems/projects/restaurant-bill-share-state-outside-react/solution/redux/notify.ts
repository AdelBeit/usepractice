import { addToast, dismissToast, store } from "./store";

const TOAST_MS = 4000;
let nextToastId = 1;

// A plain function, so code outside React can call it.
export function notify(message: string) {
   const id = nextToastId++;
   store.dispatch(addToast({ id, message }));
   setTimeout(() => store.dispatch(dismissToast(id)), TOAST_MS);
}
