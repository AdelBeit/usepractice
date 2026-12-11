import { createStorageStore } from "./storage";

const KEY = "interview-practice-wrap";
const storage = createStorageStore();

const readWrap = () => storage.read(KEY) === "1";

const toggleWrap = () => storage.write(KEY, readWrap() ? "0" : "1");

export function useWordWrap(): [boolean, () => void] {
  return [storage.useValue(readWrap, false), toggleWrap];
}
