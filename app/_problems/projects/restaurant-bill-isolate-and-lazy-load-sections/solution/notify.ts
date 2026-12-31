import { useAppStore } from "./store";

const TOAST_MS = 4000;
let nextToastId = 1;

// A plain function, so code outside React can call it.
export function notify(message: string) {
   const id = nextToastId++;
   const { addToast, dismissToast } = useAppStore.getState();
   addToast(id, message);
   setTimeout(() => dismissToast(id), TOAST_MS);
}
